import typer

app = typer.Typer()

@app.command()
def hello():
    """Say hello."""
    typer.echo("Hello from sys6-cli!")

@app.command()
def status():
    """Print system status."""
    typer.echo("System Status:")
    typer.echo("  sys6-cli: ONLINE")
    typer.echo("  sys5-daemon: OFFLINE")
    typer.echo("  sys11-linker: OFFLINE")

if __name__ == "__main__":
    app()
