"""Domain errors, independent of HTTP. ``main.py`` maps them to status codes."""


class AppError(Exception):
    """Base class for expected, user-facing errors."""


class NotFoundError(AppError):
    pass


class ConflictError(AppError):
    pass


class InvalidDataError(AppError):
    pass
