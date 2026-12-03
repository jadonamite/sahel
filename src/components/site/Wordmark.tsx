import { Mark } from '@/ui/Mark';

export function Wordmark({ size = 28 }: { size?: number }) {
  return (
    <span className="wordmark">
      <Mark size={size} />
      <span>Sahel</span>
    </span>
  );
}
