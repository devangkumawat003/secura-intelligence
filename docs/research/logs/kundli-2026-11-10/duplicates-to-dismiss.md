# Duplicate suggestions from a double read (10 Nov 2026, 03:37–03:38 UTC)

A reader run (`read-ids.mts`) treated already-read pages as unread (its "already read?" check failed silently on a 542-page list; fixed: checks in chunks and stops on error). Four pages were read a second time; two of them produced suggestions that repeat ones already proposed or accepted from the first read. Nothing was accepted from the second read. Rejecting stays with a person (delegated-review rules), so these wait for the owner:

| Page | Account | Duplicate suggestion (second read) | Same as |
|---|---|---|---|
| 5de11a2a (Iceland) | Police Commissioner NE Iceland | c804f081 stage = intent | a7000cff (accepted) |
| 8256f4b6 (koktejl, Czech) | Bohemian Switzerland NP | f9e128de dock site "v odlehlé části parku" | 76956ab8 |
| 8256f4b6 | Bohemian Switzerland NP | 320d32e7 grant.amount "více než 500 tisíc korun" | ed060395 |

The second read of 8256f4b6 also proposed two people facts not in the first read (8b8d2160 "člen představenstva", 3c7820e1 "ředitelka Nadace ORLEN Unipetrol"); these are new, not duplicates, and go through review like any other.
Reason code if rejected: duplicate.
