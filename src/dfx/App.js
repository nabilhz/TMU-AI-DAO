import React, { useEffect, useState } from "react";
import { governanceActor } from "../governance"; // الرابط للملف اللي درناه

function App() {
  const [proposals, setProposals] = useState([]);

  useEffect(() => {
    async function fetchProposals() {
      const list = await governanceActor.listProposals();
      setProposals(list);
    }
    fetchProposals();
  }, []);

  return (
    <div>
      <h1>TMU DAO Proposals</h1>
      {proposals.map((p) => (
        <div key={p.id}>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <p>Yes: {p.votesYes} | No: {p.votesNo}</p>
        </div>
      ))}
    </div>
  );
}

export default App;

