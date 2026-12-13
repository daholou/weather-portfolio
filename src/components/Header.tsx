import { DemoToggle } from './DemoToggle';

interface Props {
  demo: boolean;
  onDemoChange: (on: boolean) => void;
}

export function Header({ demo, onDemoChange }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Forecast Trust Meter</h1>
        <p className="text-sm text-slate-600">
          How closely ECMWF, DWD ICON and NOAA GFS agree, hour by hour.
        </p>
      </div>
      <DemoToggle enabled={demo} onChange={onDemoChange} />
    </header>
  );
}
