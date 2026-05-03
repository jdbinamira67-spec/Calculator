"""
CALCULATEE — Flask Web Server
Serves the mobile-first web UI and handles calculation API requests.
"""

from flask import Flask, render_template, jsonify, request
from calculator import calculate_load
import sys
import os
import webbrowser
from threading import Timer

def resource_path(relative_path):
    """Get absolute path to resource, works for dev and for PyInstaller."""
    try:
        # PyInstaller creates a temp folder and stores path in _MEIPASS
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)

app = Flask(__name__,
            template_folder=resource_path('templates'),
            static_folder=resource_path('static'))


@app.route("/")
def index():
    """Serve the main calculator page."""
    return render_template("index.html")


@app.route("/api/calculate", methods=["POST"])
def api_calculate():
    """
    Calculate load analysis from appliance data.

    Expects JSON payload:
    {
        "appliances": [
            {
                "name": str,
                "watts": float,
                "hours": float,
                "duty_cycle": float (0-1),
                "power_factor": float (0.7-1.0, optional)
            },
            ...
        ],
        "circuit_rating": float,
        "global_power_factor": float (fallback for custom appliances),
        "utility_rate": float
    }
    """
    data = request.get_json()

    if not data:
        return jsonify({"error": "No data provided"}), 400

    try:
        result = calculate_load(
            appliances=data.get("appliances", []),
            circuit_rating=data.get("circuit_rating", 20),
            global_power_factor=data.get("global_power_factor", 0.9),
            utility_rate=data.get("utility_rate", 11.8542),
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def open_browser():
    webbrowser.open_new('http://127.0.0.1:5000/')

if __name__ == "__main__":
    print("\n[*] CALCULATEE running!")
    print("[>] Opening in your default web browser...")
    print("[>] Manual link: http://127.0.0.1:5000\n")
    
    # Wait 1.5 seconds for the server to start, then open the browser
    Timer(1.5, open_browser).start()
    
    # Must run with debug=False when packaged as exe
    app.run(debug=False, host="0.0.0.0", port=5000)
