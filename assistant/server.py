"""Локальный сервер: принимает вопрос и данные из браузера и возвращает ответ агента."""

import json
import sys
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from dotenv import load_dotenv

import agent

HOST = "127.0.0.1"
PORT = 8765
MAX_BODY = 2_000_000
# Страница, открытая двойным щелчком (file://), присылает Origin «null»
ALLOWED_ORIGIN = "null"


def create_handler(model):
    """Создаёт обработчик запросов для выбранной модели."""

    class Handler(BaseHTTPRequestHandler):
        def send_json(self, status, payload):
            """Отправляет ответ в виде JSON."""
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
            self.end_headers()
            self.wfile.write(body)

        def do_OPTIONS(self):
            """Отвечает на предварительную проверку браузера (CORS)."""
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
            self.send_header("Access-Control-Allow-Methods", "POST")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.end_headers()

        def do_POST(self):
            """Принимает {messages, data} и возвращает {answer}."""
            # Обычные сайты из интернета не должны тратить ваш ключ
            if self.headers.get("Origin") != ALLOWED_ORIGIN:
                self.send_json(403, {"error": "Запрос разрешён только из index.html."})
                return
            if self.path != "/chat" or self.headers.get_content_type() != "application/json":
                self.send_json(404, {"error": "Неизвестный запрос."})
                return

            try:
                length = int(self.headers.get("Content-Length", 0))
                if not 0 < length <= MAX_BODY:
                    raise ValueError("неверный размер")
                request = json.loads(self.rfile.read(length))
                history, data = request["messages"], request["data"]
                if history[-1]["role"] != "user" or not isinstance(data["today"], str):
                    raise ValueError("неверное содержимое")
            except (ValueError, KeyError, IndexError, TypeError):
                self.send_json(400, {"error": "Некорректный запрос."})
                return

            try:
                self.send_json(200, {"answer": agent.ask(model, data, history)})
            except Exception as error:  # сервер не должен падать из-за ошибки провайдера
                traceback.print_exc()
                message = f"{type(error).__name__}: {error}"[:300]
                self.send_json(502, {"error": f"модель не ответила. {message}"})

    return Handler


def main():
    """Читает .env, создаёт модель и запускает сервер."""
    sys.stdout.reconfigure(errors="replace")
    sys.stderr.reconfigure(errors="replace")
    load_dotenv(Path(__file__).with_name(".env"))
    try:
        model = agent.create_model()
    except Exception as error:
        sys.exit(f"Не удалось создать модель: {error}\nПроверьте файл assistant/.env (см. .env.example).")

    server = ThreadingHTTPServer((HOST, PORT), create_handler(model))
    print(f"Ассистент запущен: http://{HOST}:{PORT}. Откройте index.html. Остановить: Ctrl+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
