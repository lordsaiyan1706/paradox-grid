import { CrownMark, MaskMark, Portrait, SceneHeading, at } from '../primitives';

function Figure({ kind, delay }: { kind: 'knight' | 'knave'; delay: number }) {
  const knight = kind === 'knight';
  return (
    <figure className="flex flex-col items-center text-center">
      <div className="intro-pop flex flex-col items-center" style={at(delay)}>
        {knight ? <CrownMark className="mb-3 h-8 w-14 text-cine-sage sm:h-10 sm:w-16" /> : <MaskMark className="mb-3 h-8 w-14 text-cine-rose sm:h-10 sm:w-16" />}
        <Portrait variant={knight ? 1 : 4} tone={kind} size="lg" glow />
      </div>
      <figcaption className="mt-5">
        <div className={`intro-fade font-display text-xl font-medium tracking-[0.32em] sm:text-2xl ${knight ? 'text-cine-sage' : 'text-cine-rose'}`} style={at(delay + 250)}>
          {knight ? 'KNIGHT' : 'KNAVE'}
        </div>
        <div className="intro-fade mt-2 text-[16px] text-cine-ivory/85 sm:text-[17px]" style={at(delay + 550)}>
          {knight ? 'Always tells the truth.' : 'Always lies.'}
        </div>
      </figcaption>
    </figure>
  );
}

/** 01 · Meet the characters. */
export function SceneCharacters() {
  return (
    <div className="flex flex-col items-center">
      <SceneHeading title="TWO KINDS OF PEOPLE." sub="One always tells the truth. The other never does." />
      <div className="mt-10 flex items-start justify-center gap-8 sm:mt-14 sm:gap-24">
        <Figure kind="knight" delay={600} />
        <div className="intro-fade mt-24 hidden h-24 w-px bg-gradient-to-b from-transparent via-cine-ivory/20 to-transparent sm:block" style={at(900)} />
        <Figure kind="knave" delay={950} />
      </div>
    </div>
  );
}
