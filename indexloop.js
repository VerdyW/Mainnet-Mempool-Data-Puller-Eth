import { ethers } from "ethers";
import Database from "better-sqlite3";

const args = process.argv.slice(2);

const isPC = args.includes('--pc');
const isLaptop = args.includes('--laptop');

if (process.env.RPC_URL === undefined) {
    console.log("❌ RPC_URL is not set");
    process.exit(1);
}

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// --- Setup SQLite ---
if (isPC) {
const db = new Database(`mempool pc.db`);

db.exec(`
CREATE TABLE IF NOT EXISTS mempool (
    hash TEXT PRIMARY KEY,
    nonce TEXT,
    fromAddr TEXT,
    toAddr TEXT,
    valueEth TEXT,
    gasLimit TEXT,
    gasPrice TEXT,
    maxFeePerGas TEXT,
    maxPriorityFeePerGas TEXT,
    input TEXT
);
`);
const upsertStmt = db.prepare(`
INSERT INTO mempool (hash, nonce, fromAddr, toAddr, valueEth, gasLimit, gasPrice, maxFeePerGas, maxPriorityFeePerGas, input)
VALUES (@hash, @nonce, @from, @to, @value, @gasLimit, @gasPrice, @maxFeePerGas, @maxPriorityFeePerGas, @input)
ON CONFLICT(hash) DO UPDATE SET
    nonce=excluded.nonce,
    fromAddr=excluded.fromAddr,
    toAddr=excluded.toAddr,
    valueEth=excluded.valueEth,
    gasLimit=excluded.gasLimit,
    gasPrice=excluded.gasPrice,
    maxFeePerGas=excluded.maxFeePerGas,
    maxPriorityFeePerGas=excluded.maxPriorityFeePerGas,
    input=excluded.input;
`);

async function collectMempool() {
    while (true) {
        try {
            const block = await provider.send("eth_getBlockByNumber", ["pending", true]);

            if (block && block.transactions) {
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

                db.transaction(() => {
                    txs.forEach(tx => upsertStmt.run(tx));
                })();

                console.log(`✅ Upserted ${txs.length} mempool transactions`);
            }
        } catch (err) {
            console.error("⚠️ Error fetching:", err.message);
        }

        // Sleep 5s between loops (tune this as needed)
        await new Promise(res => setTimeout(res, 5000));
    }
}

collectMempool();
}
else if (isLaptop) {
const db = new Database(`mempool laptop.db`);

db.exec(`
CREATE TABLE IF NOT EXISTS mempool (
    hash TEXT PRIMARY KEY,
    nonce TEXT,
    fromAddr TEXT,
    toAddr TEXT,
    valueEth TEXT,
    gasLimit TEXT,
    gasPrice TEXT,
    maxFeePerGas TEXT,
    maxPriorityFeePerGas TEXT,
    input TEXT
);
`);
const upsertStmt = db.prepare(`
INSERT INTO mempool (hash, nonce, fromAddr, toAddr, valueEth, gasLimit, gasPrice, maxFeePerGas, maxPriorityFeePerGas, input)
VALUES (@hash, @nonce, @from, @to, @value, @gasLimit, @gasPrice, @maxFeePerGas, @maxPriorityFeePerGas, @input)
ON CONFLICT(hash) DO UPDATE SET
    nonce=excluded.nonce,
    fromAddr=excluded.fromAddr,
    toAddr=excluded.toAddr,
    valueEth=excluded.valueEth,
    gasLimit=excluded.gasLimit,
    gasPrice=excluded.gasPrice,
    maxFeePerGas=excluded.maxFeePerGas,
    maxPriorityFeePerGas=excluded.maxPriorityFeePerGas,
    input=excluded.input;
`);

async function collectMempool() {
    while (true) {
        try {
            const block = await provider.send("eth_getBlockByNumber", ["pending", true]);

            if (block && block.transactions) {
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

                db.transaction(() => {
                    txs.forEach(tx => upsertStmt.run(tx));
                })();

                console.log(`✅ Upserted ${txs.length} mempool transactions`);
            }
        } catch (err) {
            console.error("⚠️ Error fetching:", err.message);
        }

        // Sleep 5s between loops (tune this as needed)
        await new Promise(res => setTimeout(res, 5000));
    }
}

collectMempool();
} else {
    console.log("use Argument --pc or --laptop")
}


