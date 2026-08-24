import type { GeneratedPaper, PaperQuestion } from "@/lib/generate-paper"

function SubQuestionRow({ question, subQ, showCO }: { question: PaperQuestion; subQ: { label: string; text: string; marks: number; co?: string }; showCO: boolean }) {
  return (
    <tr className="border-b border-black/15 last:border-b-0">
      <td className="px-2 py-2 text-[13px] font-semibold text-black align-top whitespace-nowrap w-14">
        {question.label}
      </td>
      <td className="px-2 py-2 text-[13px] font-medium text-black align-top whitespace-nowrap w-10">
        {subQ.label.toUpperCase()}
      </td>
      <td className="px-2 py-2 text-[13px] leading-[1.6] text-black align-top min-w-0">
        {subQ.text}
      </td>
      <td className="px-2 py-2 text-[13px] font-semibold tabular-nums text-black align-top whitespace-nowrap text-center w-14">
        {subQ.marks}
      </td>
      {showCO ? (
        <td className="px-2 py-2 text-[12px] text-black/60 align-top whitespace-nowrap w-14">
          {subQ.co ?? ""}
        </td>
      ) : null}
    </tr>
  )
}

export function PaperPreview({ paper }: { paper: GeneratedPaper }) {
  const { metadata } = paper
  const showCO = metadata.showCourseOutcomes

  const allRows: React.ReactNode[] = []
  for (const group of paper.questionGroups) {
    if (group.type === "choice") {
      for (let qi = 0; qi < group.questions.length; qi++) {
        const question = group.questions[qi]!
        if (qi > 0) {
          allRows.push(
            <tr key={`or-${group.number}-${qi}`} className="border-b border-black/10">
              <td colSpan={showCO ? 5 : 4} className="px-2 py-2 text-center">
                <span className="text-[13px] font-bold text-black">OR</span>
              </td>
            </tr>,
          )
        }
        for (const sq of question.subQuestions) {
          allRows.push(
            <SubQuestionRow key={`${group.number}-${qi}-${sq.label}`} question={question} subQ={sq} showCO={showCO} />,
          )
        }
      }
    } else {
      const question = group.questions[0]!
      for (const sq of question.subQuestions) {
        allRows.push(
          <SubQuestionRow key={`${group.number}-${sq.label}`} question={question} subQ={sq} showCO={showCO} />,
        )
      }
    }
  }

  return (
    <section className="paper-document">
      <div className="px-6 py-8 sm:px-10 sm:py-10">
        <div className="mx-auto max-w-[700px]">

          {/* ── HEADER ── */}
          <header className="text-center border-b-2 border-black pb-4">
            {metadata.logo ? (
              <div className="mb-3">
                <img src={metadata.logo} alt="College logo" className="h-14 w-14 mx-auto object-contain" />
              </div>
            ) : null}
            <p className="text-[15px] font-bold tracking-wide text-black uppercase">
              {metadata.college}
            </p>
            <p className="mt-1.5 text-[12px] text-black/70">
              SESSION: {metadata.session}
            </p>
            <p className="mt-2 text-[14px] font-bold text-black">
              {metadata.examination}
            </p>
            <p className="mt-1 text-[12px] text-black/70">
              {metadata.programme} in {metadata.branch},
            </p>
            <p className="text-[12px] text-black/70">
              {metadata.semester} ({metadata.scheme})
            </p>
          </header>

          {/* ── SUBJECT ── */}
          <div className="mt-4 text-center">
            <p className="text-[13px] text-black">
              <span className="font-semibold">Subject Name: {metadata.subject}</span>
            </p>
            <p className="text-[13px] text-black">
              Subject Code: <span className="font-semibold">{metadata.subjectCode}</span>
            </p>
          </div>

          {/* ── DATE / TIME / MARKS ── */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[13px] text-black">
            <span>Date: <span className="font-semibold">{metadata.date}</span></span>
            <span>Time: <span className="font-semibold">{metadata.time}</span></span>
            <span>Max Marks: <span className="font-bold">{metadata.maximumMarks}</span></span>
          </div>

          {/* ── INSTRUCTIONS ── */}
          <div className="mt-5 border-t border-black/20 pt-3">
            <p className="text-[12px] font-bold uppercase tracking-wide text-black mb-2">
              INSTRUCTIONS TO THE CANDIDATE
            </p>
            <ol className="list-decimal pl-5 space-y-0.5">
              {metadata.instructions.map((instruction, i) => (
                <li key={i} className="text-[12px] leading-relaxed text-black/80">
                  {instruction}
                </li>
              ))}
            </ol>
          </div>

          {/* ── COURSE OUTCOMES ── */}
          {showCO && metadata.courseOutcomes.length > 0 ? (
            <div className="mt-4 border-t border-black/20 pt-3">
              <p className="text-[12px] font-bold uppercase tracking-wide text-black mb-2">
                Course Outcomes (CO)
              </p>
              <ol className="list-decimal pl-5 space-y-0.5">
                {metadata.courseOutcomes.map((co, i) => (
                  <li key={i} className="text-[12px] leading-relaxed text-black/80">
                    {co}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {/* ── QUESTIONS — CONTINUOUS TABLE ── */}
          <div className="mt-6">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-black">
                  <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-14">Q.No</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-10">Part</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black">Question</th>
                  <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-14 text-center">Marks</th>
                  {showCO ? (
                    <th className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black w-14">CO</th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {allRows}
              </tbody>
            </table>
          </div>

          {/* ── FOOTER ── */}
          {metadata.footerText ? (
            <p className="mt-8 text-center text-[12px] font-semibold text-black">
              {metadata.footerText}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
