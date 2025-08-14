export const idlFactory = ({ IDL }) => {
  const ProposalId = IDL.Int;
  const Time = IDL.Int;
  const Proposal = IDL.Record({
    'id' : ProposalId,
    'resolved' : IDL.Bool,
    'title' : IDL.Text,
    'votesYes' : IDL.Nat,
    'createdAt' : Time,
    'description' : IDL.Text,
    'deadline' : Time,
    'votesNo' : IDL.Nat,
    'passed' : IDL.Bool,
  });
  const Vote = IDL.Variant({ 'no' : IDL.Null, 'yes' : IDL.Null });
  return IDL.Service({
    'getProposal' : IDL.Func([ProposalId], [IDL.Opt(Proposal)], ['query']),
    'listProposals' : IDL.Func([], [IDL.Vec(Proposal)], ['query']),
    'resolveProposal' : IDL.Func([ProposalId], [IDL.Text], []),
    'submitProposal' : IDL.Func(
        [IDL.Text, IDL.Text, IDL.Nat],
        [ProposalId],
        [],
      ),
    'vote' : IDL.Func([ProposalId, Vote], [IDL.Text], []),
  });
};
export const init = ({ IDL }) => { return []; };
