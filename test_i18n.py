"""python -m unittest — los errores salen en el idioma del navegador."""
import ast
import unittest
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.testclient import TestClient

from i18n import http_error, translate, validation_error
from schemas import UserCreate

app = FastAPI()
app.add_exception_handler(HTTPException, http_error)
app.add_exception_handler(RequestValidationError, validation_error)


@app.post("/user")
def user(_: UserCreate):
    raise HTTPException(409, "Ese username ya está en uso")


class Idiomas(unittest.TestCase):
    def post(self, lang, **changes):
        body = {"username": "ana", "email": "ana@example.com", "password": "secreta123", "confirm_password": "secreta123"}
        return TestClient(app).post("/user", json=body | changes, headers={"Accept-Language": lang})

    def test_idioma(self):
        for lang, text in (("es", "Ese username ya está en uso"), ("es-ES,en;q=0.5", "Ese username ya está en uso"),
                           ("en-GB", "That username is already taken"), ("fr", "That username is already taken")):
            self.assertEqual(self.post(lang).json()["detail"], text, lang)

    def test_validacion(self):
        response = self.post("en", password="corta", confirm_password="corta")
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["msg"], "Password must have at least 8 characters")
        self.assertNotIn("corta", response.text)

    def test_no_falta_ninguna_traduccion(self):
        """Busca los mensajes en el código: uno nuevo sin traducir hace fallar la prueba."""
        found = 0
        for name in ("auth", "crud", "router", "schemas"):
            tree = ast.parse(Path(__file__).with_name(f"{name}.py").read_text(encoding="utf-8"))
            for call in (n for n in ast.walk(tree) if isinstance(n, ast.Call)):
                kind = getattr(call.func, "id", "")
                nodes = call.args if kind in ("ValueError", "RuntimeError") else [k.value for k in call.keywords if k.arg == "detail"]
                for node in nodes:
                    if isinstance(node, ast.Call):  # str(e): ya se ha mirado donde se lanza
                        continue
                    text = "".join(p.value if isinstance(p, ast.Constant) else "abc" for p in getattr(node, "values", [node]))
                    self.assertNotEqual(translate(text), text, text)
                    found += 1
        self.assertGreater(found, 25)


if __name__ == "__main__":
    unittest.main()
