# Calculatee

Calculatee is a mobile-first, web-based electrical load calculator designed to help users compute power consumption, circuit loads, and estimated utility costs. It provides real-time calculations based on electrical appliances, power factors, duty cycles, and circuit ratings.

## Features

- Electrical Load Analysis: Calculate total wattage, daily/monthly energy consumption (kWh), and estimated costs.
- PEC Compliance: Designed with Philippine Electrical Code guidelines in mind for load computation.
- Standalone Desktop App: Easily package the entire application into a single portable .exe file that starts a local web server and opens directly in your browser.
- Responsive UI: A modern, aesthetically pleasing mobile-first interface.

## Setup and Installation

This project uses Python and uv (or standard pip + venv) for dependency management.

### Running Locally (Development)
1. Install dependencies:
   ```bash
   uv sync
   ```
2. Start the web server:
   ```bash
   uv run app.py
   ```
3. The server will automatically open your default browser to http://127.0.0.1:5000/.

## Building the Executable

You can package this web app into a single standalone .exe using PyInstaller. The included Calculatee.spec file ensures that all HTML templates and static assets are properly bundled.

1. Run the build command:
   ```bash
   uv run pyinstaller --clean Calculatee.spec
   ```
2. The compiled executable will be located in the dist/ directory as Calculatee.exe.
3. Simply double-click Calculatee.exe to run the app on any Windows machine without needing Python installed.

## Technologies Used

- Backend: Python, Flask
- Frontend: HTML5, Vanilla CSS, JavaScript
- Packaging: PyInstaller

## License
MIT License
