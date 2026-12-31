"""Names used in more than one file."""

from pathlib import Path

DOMAIN = "leftajar"
CONF_ADDRESS = "address"
CONF_FOLDER = "folder"

# In the entry's options. Home Assistant user id -> the name that the child sees beside what that parent did.
CONF_PARENTS = "parents"
CONF_KEPT_DAYS = "kept_days"
CONF_HELP_LINE = "help_line"
CONF_TELL_UPSET = "tell_upset"

# Each child is a subentry of this kind.
CHILD = "child"
CONF_CHILD_ID = "child_id"
CONF_NAME = "name"
CONF_UPDATES = "updates"
CONF_COPY_MESSAGES = "copy_messages"
# Entity ids of calendars. Not there for a child who was added before this could be chosen.
CONF_HOLIDAYS = "holidays"

# Sent when anything on the page may have changed.
NEWS = f"{DOMAIN}_news"

PANEL = "leftajar"
HERE = Path(__file__).parent
