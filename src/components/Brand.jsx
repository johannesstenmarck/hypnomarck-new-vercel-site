import { useId } from 'react';
import { Link } from 'react-router-dom';

export default function Brand() {
  const filter = 'brand-' + useId().replace(/:/g,'');
  return <Link to="/" className="brand" aria-label="Johannes Stenmarck, startsida">
    <svg viewBox="211 19 657 181" role="img" aria-label="Johannes Stenmarck – Hypnoterapeut & Coach">
      <defs><filter id={filter} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .92549  0 0 0 0 .90980  0 0 0 0 .86275  .4252 1.4304 .1444 0 -.5"/></filter></defs>
      <image href="/images/brand-reference.png" width="1053" height="1494" filter={`url(#${filter})`}/>
    </svg>
  </Link>;
}
