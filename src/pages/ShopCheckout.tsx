import React from 'react';
import { useWallet } from '../state/WalletProvider';

export default function ShopCheckout({ item }) {
	// item: { id, price, title, ... }
	const wallet = useWallet();

	function handlePurchase() {
		const price = Math.max(0, Math.floor(item.price || 0));
		if (!wallet.spendCoins(price)) {
			// Block and inform user
			alert('Not enough coins for this purchase.');
			return;
		}
		// Success: you may continue with UI flow (no backend yet)
		alert(`Purchased ${item.title} for ${price} coins.`);
		// balance updated in wallet and reflected everywhere
	}

	return (
		<div>
			{/* ...existing UI ... */}
			<button onClick={handlePurchase}>Buy for {item.price} coins</button>
			{/* ...existing UI ... */}
		</div>
	);
}