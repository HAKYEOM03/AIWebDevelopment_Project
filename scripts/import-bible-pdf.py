"""Import the supplied 2026 booklet (requires pypdf)."""
import collections
import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader


def clean(text):
    return re.sub(r"\s+", " ", text).strip()


def unspace(text):
    # The memorization pages use a space between glyphs and two between words.
    return clean(re.sub(r"(?<=\S) (?=\S)", "", text))


def lines(items):
    rows = []
    for x, y, text in sorted(items, key=lambda item: -item[1]):
        if not rows or abs(rows[-1][0] - y) > 2.5:
            rows.append((y, []))
        rows[-1][1].append((x, text))
    return " ".join("".join(text for _, text in sorted(row)) for _, row in rows)


def read_booklet(path):
    pages = {}
    for i, page in enumerate(PdfReader(path).pages, 1):
        sides = [[], []]
        last = 0

        def visit(text, cm, tm, font, size):
            nonlocal last
            if not text.strip():
                return
            x = tm[4] * cm[0] + tm[5] * cm[2] + cm[4]
            y = tm[4] * cm[1] + tm[5] * cm[3] + cm[5]
            if x > 10:
                last = int(x >= 420)
            sides[last].append((x, y, text))

        page.extract_text(visitor_text=visit)
        for side, items in enumerate(sides):
            logical = i if side == i % 2 else 193 - i
            if 1 <= logical <= 190:
                # HWP sometimes emits a font-change text fragment at (0, page height).
                # Restore its position immediately before the following positioned text.
                for j, (x, y, text) in enumerate(items):
                    if x <= 10 and not re.fullmatch(r'\d+|[①②③④]', text.strip()):
                        following = next(((xx, yy) for xx, yy, _ in items[j+1:] if xx > 10), None)
                        if following:
                            items[j] = (following[0] - 0.1, following[1], text)
                pages[logical] = (i, side, items)
    return pages


def number_starts(items, base):
    return sorted([(int(t.strip()), y) for x, y, t in items
                   if 42 <= x-base <= 49 and y > 75 and re.fullmatch(r"\d{1,3}", t.strip())],
                  key=lambda item: -item[1])


def section_for_number(number, old):
    ranges = [(120, 1, 1), (200, 2, 121), (290, 3, 201), (400, 4, 291)] if old else [
        (155, 8, 1), (195, 9, 156), (400, 10, 196)]
    return next((part, start) for end, part, start in ranges if number <= end)


def make_questions(pages):
    keys = {True: {}, False: {}}
    questions = []
    for logical, (pdf_page, side, items) in pages.items():
        if logical > 160:
            continue
        old = logical <= 80
        for (x, y, text), (xx, yy, value) in zip(items, items[1:]):
            if re.fullmatch(r"\d{2,3}", text.strip()) and value.strip() in ('①', '②', '③', '④') and abs(y-yy) < 2 and 10 < xx-x < 60:
                number = int(text.strip())
                assert number not in keys[old], (logical, number)
                keys[old][number] = 'ABCD'['①②③④'.index(value.strip())]
    for old in (True, False):
        assert set(keys[old]) == set(range(1, 401))

    for logical, (pdf_page, side, items) in sorted(pages.items()):
        base = side * 420.5
        starts = number_starts(items, base)
        assert len(starts) == 5, (logical, starts)
        difficulties = re.findall(r'난\s*이\s*도\s*:?\s*([상중하])', ''.join(t for _, _, t in items))
        assert len(difficulties) == 5, (logical, difficulties)
        indices = [next(j for j, (x, y, t) in enumerate(items) if y == top and t.strip().isdigit() and int(t.strip()) == number and 42 <= x-base <= 49) for number, top in starts]
        for index, (number, top) in enumerate(starts):
            end = indices[index+1] if index+1 < len(indices) else len(items)
            region = [(x, y, t) for x, y, t in items[indices[index]:end] if 65 < y <= top+10 and x > 10]
            if logical <= 160:
                old = logical <= 80
                left = [(x, y, t) for x, y, t in region if x-base <= 250]
                right = [(x, y, t) for x, y, t in region if x-base > 250]
                main = lines(left).translate(str.maketrans('➀➁➂➃', '①②③④'))
                chunks = re.split('[①②③④]', main)
                assert len(chunks) == 5, (logical, number, main)
                question = clean(re.sub(r'^\s*\d{1,3}\s*', '', chunks[0]))
                options = [clean(v) for v in chunks[1:]]
                details = lines(right)
                explanation = clean(re.sub(r'해\s*설|\(?\s*난\s*이\s*도\s*:?\s*[상중하]\s*\)?', '', details).strip(' ()'))
                part, start = section_for_number(number, old)
                questions.append(dict(id=number+(0 if old else 400), part=part, set=(number-start)//20+1,
                                      sourceNumber=number, question=question, options=options, answer=keys[old][number],
                                      difficulty=difficulties[index], explanation=explanation, sourcePage=pdf_page))
            else:
                part, offset = next((part, offset) for limit, part, offset in [
                    (166, 5, 800), (168, 6, 830), (175, 7, 840), (183, 11, 875), (190, 12, 915)] if logical <= limit)
                header = [(x, y, t) for x, y, t in region if abs(y-top) < 5]
                body = [(x, y, t) for x, y, t in region if y < top-6]
                ref_text = lines([(x, y, t) for x, y, t in header if x-base < 220])
                match = re.search(r'난\s*이\s*도\s*:?\s*([상중하])', ref_text)
                assert match, (logical, number, ref_text)
                ref = clean(re.sub(r'^\s*\d{1,3}\s*', '', ref_text[:match.start()])).rstrip(' (')
                answer_text = re.sub(r'정\s*답\s*:?\s*', '', lines([(x, y, t) for x, y, t in header if x-base >= 220]))
                answers = [unspace(v).strip(' :') for v in re.split('[,，]', answer_text) if v.strip(' :')]
                passage = unspace(lines(body))
                blanks = re.findall(r'[\(（]\s*[\)）]', passage)
                if len(blanks) == 2 and len(answers) == 1 and part == 12 and number == 30:
                    answers *= 2
                assert len(blanks) == len(answers) and len(answers) in (1, 2), (logical, number, passage, answers)
                questions.append(dict(id=offset+number, part=part, set=(number-1)//10+1, sourceNumber=number,
                                      question=re.sub(r'[\(（]\s*[\)）]', '(___)', passage), options=[], answer='',
                                      blankAnswers=answers, reference=unspace(ref), difficulty=match.group(1), sourcePage=pdf_page))
    assert len(questions) == 950 and {q['id'] for q in questions} == set(range(1, 951))
    assert collections.Counter(q['difficulty'] for q in questions) == {'하': 306, '중': 455, '상': 189}
    assert sum(len(q.get('blankAnswers', [])) for q in questions) == 204
    assert all(q['question'] and (q.get('blankAnswers') or (all(q['options']) and q['explanation'])) for q in questions)
    return sorted(questions, key=lambda q: q['id'])


if __name__ == '__main__':
    questions = make_questions(read_booklet(sys.argv[1]))
    output = Path(__file__).resolve().parents[1] / 'src/data/bible/questions.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(questions, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(f'Imported {len(questions)} questions: {output}')
