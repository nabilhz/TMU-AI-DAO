export const idlFactory = ({ IDL }) => {
  const Account = IDL.Principal;
  const Balance = IDL.Nat;
  return IDL.Service({
    'balanceOf' : IDL.Func([Account], [Balance], ['query']),
    'burn' : IDL.Func([Balance], [IDL.Bool], []),
    'mint' : IDL.Func([Account, Balance], [], []),
    'name' : IDL.Func([], [IDL.Text], ['query']),
    'symbol' : IDL.Func([], [IDL.Text], ['query']),
    'totalSupply' : IDL.Func([], [Balance], ['query']),
    'transfer' : IDL.Func([Account, Balance], [IDL.Bool], []),
  });
};
export const init = ({ IDL }) => { return []; };
