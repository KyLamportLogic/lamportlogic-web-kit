export type AnswerFirstBlockProps =
  | { question: string; answer: string; opener?: undefined }
  | { opener: string; question?: undefined; answer?: undefined };

/** Renders the "answer-first" pattern AEO/GEO citation engines favor:
 * either a single pre-composed opener sentence (see `definitionalOpener`),
 * or an explicit question/answer pair. */
export function AnswerFirstBlock(props: AnswerFirstBlockProps) {
  if (props.opener !== undefined) {
    return (
      <p
        className="text-lg font-medium text-foreground"
        data-marketing="answer-first-opener"
      >
        {props.opener}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2" data-marketing="answer-first-block">
      <p className="text-base font-semibold text-foreground">{props.question}</p>
      <p className="text-lg text-muted-foreground">{props.answer}</p>
    </div>
  );
}

export default AnswerFirstBlock;
