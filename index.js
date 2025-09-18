import {ethers} from "ethers";
import {createObjectCsvWriter} from "csv-writer";

function getFormattedDateTime() {
  const now = new Date();

  // Get day, month, and year
  let day = now.getDate();
  let month = now.getMonth() + 1; // getMonth() returns 0-indexed month
  let year = now.getFullYear();

  // Add leading zeros if day or month is a single digit
  day = day < 10 ? '0' + day : day;
  month = month < 10 ? '0' + month : month;

  // Format as dd-mm-yyyy
  return `${day}-${month}-${year}`;
}

const formattedDate = getFormattedDateTime();

const provider = new ethers.JsonRpcProvider("https://lingering-light-road.quiknode.pro/a330605e569f2ac253ab6a5341505955dd1b8679/");

// --- Setup CSV writer ---
const csvWriter = createObjectCsvWriter({
  path: `${formattedDate} mempool_snapshot.csv`,
  header: [
    { id: "hash", title: "Hash" },
    { id: "nonce", title: "Nonce" },
    { id: "from", title: "From" },
    { id: "to", title: "To" },
    { id: "value", title: "ValueETH" },
    { id: "gasLimit", title: "GasLimit" },
    { id: "gasPrice", title: "GasPrice" },
    { id: "maxFeePerGas", title: "MaxFeePerGas" },
    { id: "maxPriorityFeePerGas", title: "MaxPriorityFeePerGas" },
    { id: "input", title: "Input" }
  ],
});

async function main() {
  console.log("Fetching pending txs from mempool...");

  // Get pending block (this includes all mempool txs)
  const block = await provider.send("eth_getBlockByNumber", ["pending", true]);

  if (!block || !block.transactions) {
    console.log("❌ No pending transactions found.");
    process.exit(0);
  }

  const txs = block.transactions.map(tx => ({
    hash: tx.hash,
    nonce: tx.nonce,
    from: tx.from,
    to: tx.to,
    value: ethers.formatEther(tx.value),
    gasLimit: tx.gas || tx.gasLimit,
    gasPrice: tx.gasPrice,
    maxFeePerGas: tx.maxFeePerGas,
    maxPriorityFeePerGas: tx.maxPriorityFeePerGas,
    input: tx.input,
  }));

  await csvWriter.writeRecords(txs);

  console.log(`✅ Saved ${txs.length} mempool transactions to mempool_snapshot.csv`);
  process.exit(0);
}

main().catch(console.error);