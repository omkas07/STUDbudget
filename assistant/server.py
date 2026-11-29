"""Локальный сервер: принимает вопрос и данные из браузера и возвращает ответ агента."""

import base64
import json
import sys
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from dotenv import load_dotenv

import agent
import receipt
import statement
import voice

HOST = "127.0.0.1"
PORT = 8765
MAX_BODY = 2_000_000
MAX_AUDIO = 10_000_000
MAX_STATEMENT = 14_000_000  # файл до 10 МБ в кодировке base64
MAX_PHOTO = 8_000_000  # браузер уменьшает фото перед отправкой
# Страница с этого сервера присылает свой адрес; открытая двойным щелчком (file://) — «null»
ALLOWED_ORIGINS = {f"http://{HOST}:{PORT}", f"http://localhost:{PORT}", "null"}
# Файлы приложения, которые сервер отдаёт браузеру: так разрешение на микрофон запоминается
APP_DIR = Path(__file__).resolve().parent.parent
STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/script.js": ("script.js", "text/javascript; charset=utf-8"),
    "/auth.js": ("auth.js", "text/javascript; charset=utf-8"),
    "/i18n.js": ("i18n.js", "text/javascript; charset=utf-8"),
}


def create_handler(model, transcribe=voice.transcribe, speak=voice.speak):
    """Создаёт обработчик запросов: модель агента, распознавание и озвучка речи."""

    class Handler(BaseHTTPRequestHandler):
        def send_body(self, status, content_type, body):
            """Отправляет ответ указанного типа."""
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_cors()
            self.end_headers()
            self.wfile.write(body)

        def send_json(self, status, payload):
            """Отправляет ответ в виде JSON."""
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_body(status, "application/json; charset=utf-8", body)

        def send_cors(self):
            """Разрешает ответ только страницам приложения."""
            origin = self.headers.get("Origin")
            if origin in ALLOWED_ORIGINS:
                self.send_header("Access-Control-Allow-Origin", origin)

        def do_GET(self):
            """Отдаёт страницу приложения: index.html, style.css и script.js."""
            entry = STATIC_FILES.get(self.path.split("?")[0])
            if not entry:
                self.send_json(404, {"error": "Не найдено."})
                return
            name, content_type = entry
            body = (APP_DIR / name).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(body)

        def do_OPTIONS(self):
            """Отвечает на предварительную проверку браузера (CORS)."""
            self.send_response(204)
            self.send_cors()
            self.send_header("Access-Control-Allow-Methods", "POST")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.end_headers()

        def do_POST(self):
            """Направляет запрос: /chat, /transcribe, /speak, /import или /receipt."""
            # Обычные сайты из интернета не должны тратить ваш ключ
            if self.headers.get("Origin") not in ALLOWED_ORIGINS:
                self.send_json(403, {"error": "Запрос разрешён только из index.html."})
                return

            content_type = self.headers.get_content_type()
            if self.path == "/chat" and content_type == "application/json":
                self.handle_chat()
            elif self.path == "/transcribe" and content_type.startswith("audio/"):
                self.handle_transcribe(content_type)
            elif self.path == "/speak" and content_type == "application/json":
                self.handle_speak()
            elif self.path == "/import" and content_type == "application/json":
                self.handle_import()
            elif self.path == "/receipt" and content_type == "application/json":
                self.handle_receipt()
            else:
                self.send_json(404, {"error": "Неизвестный запрос."})

        def read_body(self, limit):
            """Читает тело запроса; при недопустимом размере вызывает ValueError."""
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= limit:
                raise ValueError("неверный размер")
            return self.rfile.read(length)

        def handle_chat(self):
            """Принимает {messages, data} и возвращает {answer, added}."""
            try:
                request = json.loads(self.read_body(MAX_BODY))
                history, data = request["messages"], request["data"]
                if history[-1]["role"] != "user" or not isinstance(data["today"], str):
                    raise ValueError("неверное содержимое")
            except (ValueError, KeyError, IndexError, TypeError):
                self.send_json(400, {"error": "Некорректный запрос."})
                return
            if model is None:
                self.send_json(502, {"error": "ассистент не настроен, проверьте assistant/.env"})
                return
            self.run_model(lambda: agent.ask(model, data, history))

        def handle_transcribe(self, content_type):
            """Принимает запись голоса и возвращает {text}."""
            try:
                audio = self.read_body(MAX_AUDIO)
            except ValueError:
                self.send_json(400, {"error": "Запись пустая или слишком длинная."})
                return
            self.run_model(lambda: {"text": transcribe(audio, content_type)})

        def handle_speak(self):
            """Принимает {text} и возвращает озвучку в формате MP3."""
            try:
                text = str(json.loads(self.read_body(MAX_BODY))["text"]).strip()
                if not text:
                    raise ValueError("пустой текст")
            except (ValueError, KeyError, TypeError):
                self.send_json(400, {"error": "Некорректный запрос."})
                return
            self.run_model(lambda: speak(text))

        def handle_receipt(self):
            """Принимает {image, categories, today} и возвращает операции с фото."""
            try:
                request = json.loads(self.read_body(MAX_PHOTO))
                image, today = str(request["image"]), str(request["today"])
                categories = dict(request["categories"])
            except (ValueError, KeyError, TypeError):
                self.send_json(400, {"error": "Не удалось прочитать фото."})
                return
            if model is None:
                self.send_json(502, {"error": "ассистент не настроен, проверьте assistant/.env"})
                return
            self.run_model(lambda: receipt.read_receipt(model, image, categories, today))

        def handle_import(self):
            """Принимает {name, file, categories} и возвращает операции из выписки."""
            try:
                request = json.loads(self.read_body(MAX_STATEMENT))
                name, categories = str(request["name"]), dict(request["categories"])
                content = base64.b64decode(request["file"], validate=True)
            except (ValueError, KeyError, TypeError):
                self.send_json(400, {"error": "Не удалось прочитать файл (не больше 10 МБ)."})
                return
            # Выписка разбирается программно, модель ИИ здесь не используется
            self.run_model(lambda: statement.import_statement(name, content, categories))

        def run_model(self, action):
            """Выполняет обращение к модели и отправляет результат или текст ошибки."""
            try:
                result = action()
                if isinstance(result, bytes):
                    self.send_body(200, "audio/mpeg", result)
                else:
                    self.send_json(200, result)
            except Exception as error:  # сервер не должен падать из-за ошибки провайдера
                traceback.print_exc()
                message = f"{type(error).__name__}: {error}"[:300]
                self.send_json(502, {"error": f"не получилось выполнить запрос. {message}"})

    return Handler


def main():
    """Читает .env, создаёт модель и запускает сервер."""
    sys.stdout.reconfigure(errors="replace")
    sys.stderr.reconfigure(errors="replace")
    load_dotenv(Path(__file__).with_name(".env"))
    try:
        model = agent.create_model()
    except Exception as error:
        # Без модели не работает только чат: импорт выписки доступен и так
        model = None
        print(f"Не удалось создать модель: {error}. Проверьте assistant/.env (см. .env.example).")
        print("Импорт выписки будет работать, ИИ-ассистент — нет.")

    server = ThreadingHTTPServer((HOST, PORT), create_handler(model))
    print(f"Ассистент запущен. Откройте в браузере http://{HOST}:{PORT}/ . Остановить: Ctrl+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
