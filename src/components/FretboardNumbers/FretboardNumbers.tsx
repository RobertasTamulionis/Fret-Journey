export default function FretboardNumbers({ fretCount }: { fretCount: number }) {
  return (
    <div className="fretboard__numbers">
      {Array.from({ length: fretCount }, (_, index) => index + 1).map(
        (fret) => (
          <div className="fretboard__number" key={fret}>
            {fret}
          </div>
        ),
      )}
    </div>
  );
}
