/* global BigInt */
import React, { useEffect, useState } from "react";
import { Actor, HttpAgent } from "@dfinity/agent";
import { idlFactory as governance_idl } from "./dfx/governance.did.js";
import { idlFactory as token_idl } from "./dfx/token.did.js";

// Canister IDs (القيم اللي عندك)
const GOVERNANCE_CANISTER_ID = "b77ix-eeaaa-aaaaa-qaada-cai";
const TOKEN_CANISTER_ID = "avqkn-guaaa-aaaaa-qaaea-cai";

function nanosToLocalString(deadline) {
  // يدعم أن تكون القيمة bigint أو number أو string
  try {
    if (deadline === null || deadline === undefined) return "N/A";
    if (typeof deadline === "bigint") {
      // deadline بالنانوثانية -> نحول إلى ميلي ثانية
      return new Date(Number(deadline / BigInt(1_000_000))).toLocaleString();
    }
    if (typeof deadline === "number") {
      return new Date(deadline / 1_000_000).toLocaleString();
    }
    // أحياناً يكون عبارة عن string تمثيلي لرقم
    const n = Number(deadline);
    if (!Number.isNaN(n)) return new Date(n / 1_000_000).toLocaleString();
    return String(deadline);
  } catch (e) {
    return String(deadline);
  }
}

function App() {
  const [proposals, setProposals] = useState([]);
  const [balance, setBalance] = useState(0);

  // HttpAgent للـ local replica (استعمل 127.0.0.1:4943 حسب إعداداتك)
  const agent = new HttpAgent({ host: "http://127.0.0.1:4943" });

  useEffect(() => {
    let governanceActor = null;
    let tokenActor = null;

    async function initAgent() {
      try {
        // فقط للـ local replica: جلب root key لتجاوز التحقق في التطوير المحلي
        await agent.fetchRootKey();

        governanceActor = Actor.createActor(governance_idl, {
          agent,
          canisterId: GOVERNANCE_CANISTER_ID,
        });

        tokenActor = Actor.createActor(token_idl, {
          agent,
          canisterId: TOKEN_CANISTER_ID,
        });

        // تحميل الاقتراحات
        const loadProposals = async () => {
          try {
            const list = await governanceActor.listProposals();
            setProposals(list || []);
          } catch (err) {
            console.error("Error loadProposals:", err);
            setProposals([]);
          }
        };

        // تحميل رصيد التوكن للمستخدم الحالي (principal)
        const loadBalance = async () => {
          try {
            const principal = await agent.getPrincipal();
            const bal = await tokenActor.balanceOf(principal);
            // bal قد يكون bigint أو رقم؛ نحاول تحويله بأمان
            if (typeof bal === "bigint") setBalance(Number(bal));
            else if (typeof bal === "string") setBalance(Number(bal));
            else setBalance(Number(bal || 0));
          } catch (err) {
            console.error("Error fetching balance:", err);
            setBalance(0);
          }
        };

        await loadProposals();
        await loadBalance();

        // إضافة دالة submit عامة للاستعمال السريع (مستخدمة في الفورم)
        window.submitProposal = async (title, description, durationSeconds) => {
          try {
            // duration كـ seconds -> نرسل كـ bigint لأن الكانستر يتوقع Nat/Int مناسب
            await governanceActor.submitProposal(title, description, window.BigInt(durationSeconds));
            await loadProposals();
          } catch (err) {
            console.error("Error submitProposal:", err);
            throw err;
          }
        };

      } catch (err) {
        console.error("initAgent error:", err);
      }
    }

    initAgent();

    // لا حاجة لـ cleanup خاص هنا، لأن Actors بسيطة في dev
  }, []); // run once

  return (
    <div style={{ padding: 20, fontFamily: "Arial, Helvetica, sans-serif" }}>
      <h1>TMU-AI-DAO</h1>

      <h2>My Token Balance: {balance}</h2>

      <section style={{ marginTop: 20 }}>
        <h3>Submit Proposal</h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const title = e.target.title.value;
            const description = e.target.description.value;
            const duration = Number(e.target.duration.value || 60);

            try {
              if (window.submitProposal) {
                await window.submitProposal(title, description, duration);
                e.target.reset();
              } else {
                console.error("submitProposal function not initialized yet.");
              }
            } catch (err) {
              alert("Error submitting proposal: " + err);
            }
          }}
        >
          <div style={{ marginBottom: 8 }}>
            <input name="title" placeholder="Title" required style={{ width: "60%" }} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <input name="description" placeholder="Description" required style={{ width: "60%" }} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <input name="duration" type="number" defaultValue={60} placeholder="Duration (seconds)" style={{ width: 120 }} />
          </div>
          <button type="submit">Submit</button>
        </form>
      </section>

      <section style={{ marginTop: 30 }}>
        <h3>Proposals</h3>
        <ul>
          {proposals.map((p, i) => (
            <li key={i} style={{ marginBottom: 12 }}>
              <strong>{p.title}</strong> - {p.description} <br />
              Yes: {p.votesYes} | No: {p.votesNo} <br />
              Deadline: {nanosToLocalString(p.deadline)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default App;

