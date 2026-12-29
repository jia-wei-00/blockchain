import { formatEther } from "ethers";

// The UI compares contract values as decimal strings (e.g. rarity === "0"),
// while ethers returns bigint. Contracts here only return scalars or struct arrays.
const toPlain = (value) => {
  if (typeof value === "bigint") return value.toString();
  if (Array.isArray(value)) {
    return Array.from(value, (struct) =>
      Object.fromEntries(
        Object.entries(struct.toObject()).map(([k, v]) => [k, toPlain(v)])
      )
    );
  }
  return value;
};

export const callContract = async (contract, method, ...args) =>
  toPlain(await contract[method](...args));

// Sent without a gas limit so the wallet estimates it with its own margin;
// ethers' signer would pin the exact estimate, too tight for the random mint.
export const sendContract = async (contract, method, args, from) => {
  const provider = contract.runner;
  const hash = await provider.send("eth_sendTransaction", [
    {
      from,
      to: contract.target,
      data: contract.interface.encodeFunctionData(method, args),
    },
  ]);
  const receipt = await provider.waitForTransaction(hash);
  if (receipt.status !== 1) {
    throw new Error(`Transaction has been reverted by the EVM: ${hash}`);
  }
  return receipt;
};

// "1" rather than ethers' "1.0"; empty (not loaded yet) shows as "0".
export const fromWei = (value) => formatEther(value || "0").replace(/\.0$/, "");
