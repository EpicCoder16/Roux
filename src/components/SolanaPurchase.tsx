import React from 'react';
import { useWallet } from '../state/WalletProvider';

export function SolanaPurchase({ label, cost }) {
	const wallet = useWallet();

	const handleRedeem = async () => {
		const amount = Math.max(0, Math.floor(cost || 0));
		if (!wallet.spendCoins(amount)) {
			alert('Not enough coins to redeem this Solana purchase.');
			return;
		}
		// Frontend-only: show success UI
		alert(`Redeemed ${label} for ${amount} coins. (No on-chain tx in frontend-only demo)`);
	};

	return (
		<div>
			{/* ...existing UI ... */}
			<button onClick={handleRedeem}>Redeem {label} — {cost} coins</button>
			{/* ...existing UI ... */}
		</div>
	);
}