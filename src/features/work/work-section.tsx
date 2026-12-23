import { WORK_COPY } from '@/data/work';

export function WorkSection() {
  return (
    <section
      id="work"
      aria-label={WORK_COPY.sectionLabel}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-start pt-28 pb-24"
    >
      <div className="mx-auto w-full max-w-5xl px-6 sm:px-10">
        <div className="grid w-full grid-cols-1 items-start gap-12 border-0 bg-transparent md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-neutral-950 sm:text-xl">
              {WORK_COPY.selectedWork.title}
            </h2>
            <p className="mt-4 text-sm italic text-neutral-500 sm:text-base">
              {WORK_COPY.selectedWork.emptyLabel}
            </p>
            {/* Future rows: numbered index + title + link arrow, tech tag right-aligned, description, metadata footer */}
          </div>

          <div>
            <h2 className="text-lg font-semibold tracking-tight text-neutral-950 sm:text-xl">
              {WORK_COPY.openSource.title}
            </h2>
            <p className="mt-4 text-sm italic text-neutral-500 sm:text-base">
              {WORK_COPY.openSource.emptyLabel}
            </p>
            {/* Future rows: numbered index + title + link arrow, tech tag right-aligned, description, metadata footer */}
          </div>
        </div>
      </div>
    </section>
  );
}
