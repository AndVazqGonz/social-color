"""Create an Instaloader session file without storing credentials in the app."""

import sys

import instaloader


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Uso: python save_session.py TU_USERNAME")
    username = sys.argv[1].lstrip("@")
    loader = instaloader.Instaloader()
    loader.interactive_login(username)
    filename = input("Ruta para guardar la sesión [instaloader.session]: ").strip()
    loader.save_session_to_file(filename or "instaloader.session")
    print("Sesión guardada. Mantén ese archivo privado.")


if __name__ == "__main__":
    main()
