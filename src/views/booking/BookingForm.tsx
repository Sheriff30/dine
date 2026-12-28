import { type ChangeEvent, type FC, type FormEvent, type ReactNode, useRef, useState } from 'react';

import { Spinner } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useBookTableMutation } from '@hooks/mutations';
import { useFreeTimesQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useNow } from '@hooks/shared';

import { MOST_PEOPLE, OPENS } from '@constants';
import { cn, errorMessage, formatDay, formatTime, instantOf, minuteOf, toLatinDigits } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { dineButton } from '@views/site';

import { emailRules } from '@pages/auth/fields';

import { HalfPicker } from './HalfPicker';
import { lastTableOf, nearest, readWhen, toDay, type Typed } from './when';

const NOTHING: Typed = { month: '', day: '', year: '', hour: '', minute: '', half: 'am' };
const LINE =
  'type-field border-line hover:border-coal focus:border-coal h-10.75 w-full border-b bg-transparent px-4 pb-3 caret-clay outline-none';
const WRONG = 'border-danger hover:border-danger focus:border-danger text-danger placeholder:text-danger/70';
const PALE = 'placeholder:text-coal/60';

type PartProps = {
  name: Exclude<keyof Typed, 'half'>;
  label: string;
  hint: string;
  length: 2 | 4;
  value: string;
  isWrong: boolean;
  onType: (name: PartProps['name'], value: string, isFull: boolean) => void;
};

/** One box of the date or the time. Once it is full, the next one takes over. */
const Part: FC<PartProps> = ({ name, label, hint, length, value, isWrong, onType }) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = toLatinDigits(event.target.value).replace(/\D/g, '').slice(0, length);
    onType(name, digits, digits.length === length);
  };

  return (
    <input
      name={name}
      inputMode="numeric"
      autoComplete="off"
      maxLength={length}
      aria-label={label}
      aria-invalid={isWrong}
      placeholder={hint}
      value={value}
      onChange={handleChange}
      className={cn(LINE, PALE, 'min-w-0', length === 4 ? 'w-24.25' : 'w-20', isWrong && WRONG)}
    />
  );
};

type RowProps = { label: string; error?: string; children: ReactNode };

const Row: FC<RowProps> = ({ label, error, children }) => (
  <fieldset className="tablet:flex relative justify-between">
    <legend className={cn('type-field tablet:float-start tablet:w-38.75', error && 'text-danger')}>
      {label}
      <Conditional.If condition={!!error}>
        <span role="alert" className="type-error count-in max-tablet:ms-3 tablet:mt-0 tablet:block">
          {error}
        </span>
      </Conditional.If>
    </legend>
    {/* Dates and times read the same way in both languages. */}
    <div dir="ltr" className="tablet:gap-4 max-tablet:mt-2 flex gap-1">
      {children}
    </div>
  </fieldset>
);

const BookingForm: FC = () => {
  const { t, currentLanguage: language } = useAppTranslation('dine');
  const { currentUser, isAuthed } = useAuth();
  const now = useNow();
  const formRef = useRef<HTMLFormElement>(null);
  const book = useBookTableMutation();

  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [name, setName] = useState(currentUser?.name ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [people, setPeople] = useState(1);
  const [typed, setTyped] = useState<Typed>(NOTHING);
  const [isTried, setIsTried] = useState(false);

  const when = readWhen(typed, now);
  const { data: free } = useFreeTimesQuery('day' in when ? when.day : null, people);
  const isAsked = when.kind === 'ok' || when.kind === 'quarter';
  const isFull = when.kind === 'ok' && !!free && !free.some((time) => Date.parse(time) === Date.parse(when.at));

  const nameError = name.trim() ? undefined : t('form.required');
  const emailCheck = email.trim() ? emailRules(t('form.badEmail')).validate(email) : t('form.required');
  const emailError = typeof emailCheck === 'string' ? emailCheck : undefined;
  const errorOf = (field: 'date' | 'time') => {
    if (when.kind === 'wrong' && when.field === field) return t(field === 'date' ? 'form.badDate' : 'form.badTime');
    if (isTried && when.kind === 'incomplete' && (when.field === field || when.field === 'both')) return t('form.incomplete');
  };
  const shown = <T,>(error: T) => (isTried ? error : undefined);

  const longDay = (day: string) => formatDay(day, language, { weekday: 'long', day: 'numeric', month: 'long' });
  const choices = free && isAsked && (isFull || when.kind === 'quarter') ? nearest(free, when.at) : [];

  /** One sentence about why this time won't do. Typing on clears it. */
  const notice = () => {
    if (when.kind === 'past' || when.kind === 'far') return t(`form.${when.kind}`);
    if (when.kind === 'closed') {
      const at = (minute: number) => formatTime(instantOf(when.day, minute), language);
      return t('form.closed', { day: formatDay(when.day, language, { weekday: 'long' }), from: at(OPENS), to: at(lastTableOf(when.day)) });
    }
    if (isAsked && free?.length === 0) return t('form.fullDay', { day: longDay(when.day) });
    if (when.kind === 'quarter') return t('form.quarter');
    if (isFull && isAsked) return t('form.full', { time: formatTime(when.at, language) });
    if (!book.isError) return null;
    const message = errorMessage(book.error, '');
    if (message.includes('full')) return t('form.full', { time: isAsked ? formatTime(when.at, language) : '' });
    return message.includes('too_many') ? t('form.tooMany') : t('form.failed');
  };
  const isWhenKnown = when.kind !== 'incomplete' && when.kind !== 'wrong';
  const message = isWhenKnown && notice();

  const handleType = (part: Exclude<keyof Typed, 'half'>, value: string, isFilled: boolean) => {
    setTyped((last) => ({ ...last, [part]: value }));
    book.reset();
    if (!isFilled || value === typed[part]) return;
    const boxes = [...(formRef.current?.querySelectorAll<HTMLInputElement>('fieldset input') ?? [])];
    boxes[boxes.findIndex((box) => box.name === part) + 1]?.focus();
  };
  const handleHalf = (half: 'am' | 'pm') => setTyped((last) => ({ ...last, half }));
  const handleChoice = (at: string) => {
    const minutes = minuteOf(at);
    const hour = Math.floor(minutes / 60);
    setTyped((last) => ({
      ...last,
      hour: String(hour % 12 || 12).padStart(2, '0'),
      minute: String(minutes % 60).padStart(2, '0'),
      half: hour >= 12 ? 'pm' : 'am',
    }));
    book.reset();
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setIsTried(true);
    if (nameError || emailError || when.kind !== 'ok' || isFull) {
      // What needs putting right gets the cursor, once it has been marked.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
      return;
    }
    book.mutate(
      { id: requestId, startsAt: when.at, people, name: name.trim(), email: email.trim() },
      { onError: () => setRequestId(crypto.randomUUID()) },
    );
  };
  const handleAnother = () => {
    book.reset();
    setRequestId(crypto.randomUUID());
    setTyped(NOTHING);
    setIsTried(false);
  };

  const FRAME =
    'rise-in desktop:mt-64.5 tablet:mx-auto desktop:mx-0 tablet:min-h-136.25 tablet:w-135 tablet:p-12 tablet:max-desktop:mt-9.5 shadow-plate relative mt-32.5 shrink-0 bg-white px-8 pt-9 pb-8.75 [--step:1]';

  if (book.isSuccess && book.variables) {
    const { startsAt } = book.variables;
    const values = {
      people: t('form.people', { count: book.variables.people }),
      day: longDay(toDay(typed) ?? startsAt.slice(0, 10)),
      time: formatTime(startsAt, language),
      number: book.data,
    };
    return (
      <div role="status" className={cn(FRAME, 'flex flex-col items-center justify-center gap-6 text-center')}>
        <h2 className="type-heading text-ink">{t('done.title')}</h2>
        <p className="type-field text-ink max-w-95">{t('done.text', values)}</p>
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <KitLink href={FULL_ROUTES_PATH.DINE.MINE} className={dineButton({ tone: 'dark' })}>
              {t('done.mine')}
            </KitLink>
          </Conditional.If>
          <Conditional.Else>
            <KitLink
              href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}?next=${FULL_ROUTES_PATH.DINE.MINE}`}
              className="type-field focus-ring text-clay-dark underline underline-offset-4"
            >
              {t('done.keep')}
            </KitLink>
          </Conditional.Else>
        </Conditional>
        <button
          type="button"
          onClick={handleAnother}
          className="type-field focus-ring text-ink cursor-pointer underline underline-offset-4"
        >
          {t('done.another')}
        </button>
      </div>
    );
  }

  const STEP =
    'focus-ring text-clay-dark hover:bg-mist -my-2.5 flex size-11 cursor-pointer items-center justify-center text-2xl leading-none font-bold disabled:opacity-40';

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} aria-label={t('form.title')} className={FRAME}>
      <div className="flex flex-col gap-8.25">
        <div className="relative">
          <input
            name="name"
            autoComplete="name"
            maxLength={100}
            aria-label={t('form.name')}
            aria-invalid={!!shown(nameError)}
            placeholder={t('form.name')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={cn(LINE, PALE, shown(nameError) && WRONG)}
          />
          <Conditional.If condition={!!shown(nameError)}>
            <span role="alert" className="type-error text-danger count-in absolute start-4 top-13">
              {nameError}
            </span>
          </Conditional.If>
        </div>
        <div className="relative">
          <input
            name="email"
            type="email"
            dir={email ? 'ltr' : undefined}
            autoComplete="email"
            maxLength={254}
            aria-label={t('form.email')}
            aria-invalid={!!shown(emailError)}
            placeholder={t('form.email')}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={cn(LINE, PALE, shown(emailError) && WRONG)}
          />
          <Conditional.If condition={!!shown(emailError)}>
            <span role="alert" className="type-error text-danger count-in absolute start-4 top-13">
              {emailError}
            </span>
          </Conditional.If>
        </div>

        <Row label={t('form.date')} error={errorOf('date')}>
          <Part
            name="month"
            label={t('form.month')}
            hint={t('form.mm')}
            length={2}
            value={typed.month}
            isWrong={!!errorOf('date')}
            onType={handleType}
          />
          <Part
            name="day"
            label={t('form.day')}
            hint={t('form.dd')}
            length={2}
            value={typed.day}
            isWrong={!!errorOf('date')}
            onType={handleType}
          />
          <Part
            name="year"
            label={t('form.year')}
            hint={t('form.yyyy')}
            length={4}
            value={typed.year}
            isWrong={!!errorOf('date')}
            onType={handleType}
          />
        </Row>
        <Row label={t('form.time')} error={errorOf('time')}>
          <Part
            name="hour"
            label={t('form.hour')}
            hint="09"
            length={2}
            value={typed.hour}
            isWrong={!!errorOf('time')}
            onType={handleType}
          />
          <Part
            name="minute"
            label={t('form.minute')}
            hint="00"
            length={2}
            value={typed.minute}
            isWrong={!!errorOf('time')}
            onType={handleType}
          />
          <HalfPicker value={typed.half} onChange={handleHalf} />
        </Row>

        <div className="border-line flex h-10.25 items-start justify-between border-b px-2.5">
          <button type="button" aria-label={t('form.fewer')} disabled={people <= 1} onClick={() => setPeople(people - 1)} className={STEP}>
            −
          </button>
          <span className="type-name pt-0.5" aria-live="polite">
            <span aria-hidden key={people} className="count-in inline-block tabular-nums">
              {people}
            </span>
            <span className="sr-only">{t('form.people', { count: people })}</span>
          </span>
          <button
            type="button"
            aria-label={t('form.more')}
            disabled={people >= MOST_PEOPLE}
            onClick={() => setPeople(people + 1)}
            className={STEP}
          >
            +
          </button>
        </div>
      </div>

      <Conditional.If condition={!!message}>
        <div role="status" className="count-in bg-mist mt-6 px-4 py-4">
          <p className="type-small text-ink">{message}</p>
          <ul dir="ltr" className="mt-3 flex flex-wrap gap-2 empty:hidden">
            {choices.map((time) => (
              <li key={time}>
                <button
                  type="button"
                  onClick={() => handleChoice(time)}
                  className="focus-ring glide-quick border-coal hover:bg-coal min-h-11 cursor-pointer border bg-white px-3 tabular-nums transition-colors hover:text-white"
                >
                  {formatTime(time, language)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Conditional.If>

      <button type="submit" disabled={book.isPending} className={dineButton({ tone: 'dark', className: 'mt-8.25 w-full min-w-0' })}>
        <Conditional>
          <Conditional.If condition={book.isPending}>
            <Spinner />
          </Conditional.If>
          <Conditional.Else>{t('form.submit')}</Conditional.Else>
        </Conditional>
      </button>
    </form>
  );
};

export default BookingForm;
