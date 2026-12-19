"""Local review only. The private ZIP is read in memory, outside the checkout."""

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from zipfile import BadZipFile, ZipFile

SITE = Path(__file__).resolve().parent / "site"
DEFAULT = Path.home() / "Downloads" / "ScorchCore-Protocol-2D.zip"
MIME = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".png": "image/png",
    ".webp": "image/webp", ".woff": "font/woff", ".txt": "text/plain",
}


def load_site(archive):
    content = {
        "/" + file.relative_to(SITE).as_posix(): file.read_bytes()
        for file in SITE.rglob("*")
        if file.is_file() and not file.is_symlink() and file.suffix in MIME
    }
    with ZipFile(archive) as pack:
        entries = pack.infolist()
        if (len(entries) != 75 or
                sum(e.filename.startswith("sprites/") for e in entries) != 63):
            raise ValueError("Se necesita el paquete de 63 sprites y 12 imágenes.")
        for entry in entries:
            key = "/" + entry.filename
            if (not re.fullmatch(r"/(art|sprites)/[a-z0-9-]+\.webp", key)
                    or key in content or entry.file_size > 1_048_576):
                raise ValueError("El paquete contiene una entrada no válida.")
            data = pack.read(entry)
            if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
                raise ValueError("El paquete contiene una imagen no válida.")
            content[key] = data
    return content


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        host = "127.0.0.1:" + str(self.server.server_port)
        if (self.headers.get("Host") != host or
                self.headers.get("Sec-Fetch-Site", "none") not in ("none", "same-origin")):
            self.send_error(403)
            return
        key = "/index.html" if self.path == "/" else self.path
        data = self.server.files.get(key)
        if data is None:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", MIME[Path(key).suffix])
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, nargs="?", default=DEFAULT)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    try:
        files = load_site(args.archive.expanduser())
    except (OSError, BadZipFile, ValueError, RuntimeError) as exc:
        parser.error(f"Revisa el ZIP privado. {exc}")
    if args.check:
        print(f"{len(files)} archivos listos.")
        return
    with ThreadingHTTPServer(("127.0.0.1", 0), Preview) as server:
        server.files = files
        print(f"http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
