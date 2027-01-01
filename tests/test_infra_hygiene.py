import pathlib
import unittest


class TestBorderMathInfra(unittest.TestCase):
    def setUp(self) -> None:
        self.root = pathlib.Path(__file__).resolve().parent.parent

    def test_unprivileged_nginx_dockerfile_and_headers(self) -> None:
        dockerfile = (self.root / "Dockerfile").read_text(encoding="utf-8")
        self.assertIn("nginx-unprivileged", dockerfile)
        self.assertIn("npm ci", dockerfile)
        self.assertIn("HEALTHCHECK", dockerfile)
        nginx = (self.root / "nginx" / "default.conf").read_text(encoding="utf-8")
        self.assertIn("X-Content-Type-Options", nginx)
        self.assertIn("X-Frame-Options", nginx)
        self.assertIn("/healthz", nginx)

    def test_terraform_and_monitoring_present(self) -> None:
        tf = (self.root / "infra" / "main.tf").read_text(encoding="utf-8")
        self.assertIn("Go 1.23 Gateway", tf)
        self.assertIn("Rust Axum", tf)
        self.assertTrue((self.root / "monitoring" / "prometheus.yml").exists())
        self.assertTrue((self.root / "loadtest" / "k6_smoke.js").exists())


if __name__ == "__main__":
    unittest.main()
