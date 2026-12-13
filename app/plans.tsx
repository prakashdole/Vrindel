import './plans.css';
import { Arrow } from './ui';

const rows = [
  ['Frontier models', 'Monthly allowance', 'No allowance cap'],
  ['Fast models', 'Included', 'Included'],
  ['Open-weight models', 'Included', 'Included'],
  ['Uncensored model', 'Monthly allowance', 'No allowance cap'],
  ['API access', 'Not included', 'Included'],
];

// The roles repeat the table's own semantics because phones lay the rows out as a grid,
// and some screen readers stop treating a restyled table as a table.
export function Plans() {
  return <section id="plans" className="plans" aria-labelledby="plans-title"><div className="wrap">
    <header><h2 id="plans-title">Two plans, every model</h2>
      <p>Both plans include every model family and the uncensored model. Pro removes the monthly allowances and adds API access.</p></header>
    <table className="plan-table" role="table">
      <caption className="visually-hidden">Compare the Core and Pro plans</caption>
      <thead role="rowgroup"><tr role="row">
        <td role="cell"/>
        <th scope="col" role="columnheader"><span className="plan-name">Core</span><span className="plan-price">$10</span><span className="plan-line">For everyday work across every model family.</span></th>
        <th scope="col" role="columnheader" className="pro"><span className="plan-name">Pro</span><span className="plan-price">$30</span><span className="plan-line">For heavy use, with API access.</span></th>
      </tr></thead>
      <tbody role="rowgroup">{rows.map(([name, core, pro]) => <tr key={name} role="row">
        <th scope="row" role="rowheader">{name}</th>
        <td role="cell" className={core === 'Not included' ? 'no' : undefined}>{core}</td>
        <td role="cell" className="pro">{pro}</td>
      </tr>)}</tbody>
    </table>
    <div className="plan-actions"><a className="button primary" href="/studio">Try the demo</a><a className="link" href="/billing">Billing details <Arrow/></a></div>
    <p className="plan-terms">Proposed prices. Allowance sizes and the billing period will be published before sales open. Pro is still subject to request, speed and concurrency limits.</p>
  </div></section>;
}
