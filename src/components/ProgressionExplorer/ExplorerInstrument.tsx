import FretCountSelector from "@/components/FretCountSelector/FretCountSelector";
import StringCountSelector from "@/components/StringCountSelector/StringCountSelector";
import Tuning from "@/components/Tuning/Tuning";
import TuningPresetSelector from "@/components/TuningPresetSelector/TuningPresetSelector";

export default function ExplorerInstrument({ label }: { label: string }) {
  return (
    <details className="progressionExplorer__instrument">
      <summary>
        Guitar setup <span>{label}</span>
      </summary>
      <div className="progressionExplorer__instrumentGrid">
        <StringCountSelector />
        <FretCountSelector />
        <TuningPresetSelector />
        <fieldset className="progressionExplorer__tuning">
          <legend>String tuning</legend>
          <Tuning />
        </fieldset>
      </div>
    </details>
  );
}
