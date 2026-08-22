const express = require('express');
const router = express.Router();
const { callRpc } = require('../config/getContract');

// USDT (Tether) ERC-20 contract on Ethereum Mainnet
const USDT_ADDRESS = '0xdAC17F958D2ee523a2206206994597C13D831ec7';

// Function selectors (first 4 bytes of keccak256 of the signature)
const SELECTORS = {
    totalSupply: '0x18160ddd', // totalSupply()
    symbol: '0x95d89b41',      // symbol()
    decimals: '0x313ce567',    // decimals()
};

const decodeString = (hex) => {
    const data = hex.slice(2);
    const length = parseInt(data.slice(64, 128), 16);
    const strHex = data.slice(128, 128 + length * 2);
    return Buffer.from(strHex, 'hex').toString('utf8');
};

/**
 * @route    GET /api/AnujApiTest
 * @desc     Reads public state (symbol, decimals, totalSupply) from the USDT
 *           smart contract on Ethereum Mainnet, plus the latest block number.
 * @author   Anuj
 * @access   public
 * @param    {Request}  req  - Express request object. No params required.
 * @param    {Response} res  - Express response object.
 * @returns  {JSON}          { success, chain, contract, symbol, decimals, totalSupply, latestBlock }
 * @throws   500 on RPC/contract failure
 *
 * @example
 * // Example request
 * curl http://localhost:3001/api/AnujApiTest
 *
 * // Example response
 * {
 *   "success": true,
 *   "chain": "ethereum",
 *   "contract": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
 *   "symbol": "USDT",
 *   "decimals": 6,
 *   "totalSupply": "87021964045.436766",
 *   "latestBlock": 20000000
 * }
 */
router.get('/', async (req, res) => {
    try {
        const ethCall = (selector) =>
            callRpc('ethereum', 'eth_call', [
                { to: USDT_ADDRESS, data: selector },
                'latest',
            ]);

        const [symbolHex, decimalsHex, totalSupplyHex, latestBlockHex] =
            await Promise.all([
                ethCall(SELECTORS.symbol),
                ethCall(SELECTORS.decimals),
                ethCall(SELECTORS.totalSupply),
                callRpc('ethereum', 'eth_blockNumber'),
            ]);

        const symbol = decodeString(symbolHex);
        const decimals = parseInt(decimalsHex, 16);
        const totalSupplyRaw = BigInt(totalSupplyHex);
        const totalSupply = (
            Number(totalSupplyRaw) / 10 ** decimals
        ).toString();

        const result = {
            success: true,
            chain: 'ethereum',
            contract: USDT_ADDRESS,
            symbol,
            decimals,
            totalSupply,
            latestBlock: parseInt(latestBlockHex, 16),
        };

        console.log(result);

        res.json(result);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

module.exports = router;
