import { useLocation } from 'react-router-dom';

export default function LocationProbe() {
  const { pathname, search, state } = useLocation();
  return (
    <output data-testid="location">{`${pathname}${search}|${state?.from?.pathname ?? ''}`}</output>
  );
}
