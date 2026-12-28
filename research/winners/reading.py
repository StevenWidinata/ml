"""Picks the first-place write-ups to read closely and prints their main points, in order."""
import re, sys
from pathlib import Path
from tags import CACHE, RULES, clean, load
sys.stdout.reconfigure(encoding="utf8")
DOMAIN = {
 "tabular": "724 721 717 709 702 657 651 649 642 640 682 678 676 634 633 631 629 627 624 623 622 619 616 609 608 606 584 568 562 554 551 550 547 542 541 539 536 533 527 520 503 494 484 477 465 445 444 431 407 360 356 351 343 318 301 280 279 274 267 250 245 232 229 210 207 203 194 190 185 163 154 149 146 118 83 16",
 "time": "617 605 598 592 586 559 555 543 500 497 479 462 451 416 390 378 354 253 202 175 132 487 532",
 "text": "705 693 673 666 647 644 632 620 618 615 613 604 603 593 574 573 540 504 478 443 387 386 361 315 303 262 226 144 112 100",
 "image": "495 492 490 380 379 377 359 347 344 334 333 277 271 196 76 723 720 691 687 686 672 653 652 639 625 611 610 596 575 567 565 560 558 556 537 535 508 499 493 488 483 476 473 434 432 425 420 412 398 397 392 391 382 381 346 343 338 324 299 295 293 290 268 257 255 246 233 223 200",
 "audio": "704 656 654 612 576 553 454 450 419 570 546",
}
KEEP = re.compile(r"\d|key|help|improv|boost|trick|import|insight|valid|cv\b|lb\b|fold|ensembl|final|because|main|best|worked|decid|trust", re.I)
SKIP = re.compile(r"^(thank|congrat|i would like to thank|hi |hello|first of all|we would like to thank)", re.I)

def main_points(text, cap):
    parts = [s.strip(" *#|>-") for s in re.split(r"(?<=[.!?])\s+|\n+", clean(text))]
    parts = [s[:260] for s in parts if len(s) > 18 and not SKIP.match(s) and (KEEP.search(s) or any(r.search(s) for r in RULES.values()))]
    while sum(map(len, parts)) > cap:
        parts.pop(max(range(len(parts)), key=lambda i: (not any(r.search(parts[i]) for r in RULES.values()), i)))
    return " / ".join(parts)

if __name__ == "__main__":
    domain, start, stop, cap = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    order = [n for n in DOMAIN[domain].split()]
    seen, rows = set(), {}
    for r in load():
        if r["rank"] == 1: rows.setdefault(r["competition"], r)
    for n in [n for n in order if n in rows][start:stop]:
        r = rows[n]
        print(f"@@{n} {r['title'][:60]} {r['year']} [{r['metric']}]\n{main_points(r['text'], cap)}")
