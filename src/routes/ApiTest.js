const express = require('express');
const router = express.Router();
const { callRpc } = require('../config/getContract');

router.get('/', async (req, res) => {
    try {
        const latestBlockHex = await callRpc(
            'arbitrum',
            'eth_blockNumber'
        );

        const gasPriceHex = await callRpc(
            'arbitrum',
            'eth_gasPrice'
        );

       

        const latestBlock = parseInt(latestBlockHex, 16);
        const gasPriceWei = parseInt(gasPriceHex, 16);

        const result = {
            success: true,
            chain: 'arbitrum',
            latestBlock,
            gasPriceWei
        };

        console.log(result);

        res.json(result);

    } catch (error) {

        res.status(500).json({
        success: false,
        error: error.message
    });
    }
});

module.exports = router;