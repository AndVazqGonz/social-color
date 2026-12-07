"""Minimal Flask API and page for looking up Instagram profile counts."""

import os
import re

import instaloader
from flask import Flask, jsonify, render_template, request, send_file
from instaloader.exceptions import (
    ConnectionException,
    InstaloaderException,
    LoginRequiredException,
    ProfileNotExistsException,
    TooManyRequestsException,
)

app = Flask(__name__)
USERNAME_RE = re.compile(r"^[A-Za-z0-9._]{1,30}$")


def make_loader():
    loader = instaloader.Instaloader(quiet=True, download_pictures=False,
                                     download_videos=False, download_video_thumbnails=False,
                                     download_geotags=False, download_comments=False,
                                     save_metadata=False, compress_json=False)
    session_user = os.getenv("INSTAGRAM_SESSION_USER")
    session_file = os.getenv("INSTAGRAM_SESSION_FILE")
    if session_user and session_file:
        loader.load_session_from_file(session_user, session_file)
    return loader


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/demo")
def color_exploration():
    return send_file("demo.html")


@app.get("/api/profile/<username>")
def profile_lookup(username):
    username = username.removeprefix("@").strip()
    if not USERNAME_RE.fullmatch(username):
        return jsonify(error="El username no tiene un formato válido."), 400

    try:
        profile = instaloader.Profile.from_username(make_loader().context, username)
        return jsonify(
            username=profile.username,
            full_name=profile.full_name,
            biography=profile.biography,
            verified=profile.is_verified,
            followers=profile.followers,
            following=profile.followees,
            posts=profile.mediacount,
            private=profile.is_private,
        )
    except ProfileNotExistsException:
        return jsonify(error="No se encontró ese perfil."), 404
    except LoginRequiredException:
        return jsonify(error="Instagram requiere iniciar sesión para consultar este perfil. Configura una sesión válida."), 401
    except TooManyRequestsException:
        return jsonify(error="Instagram limitó temporalmente las consultas. Intenta más tarde."), 429
    except (ConnectionException, InstaloaderException) as exc:
        app.logger.warning("Instaloader lookup failed: %s", exc)
        return jsonify(error="Instagram no permitió completar la consulta. Intenta más tarde."), 502


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG") == "1")
