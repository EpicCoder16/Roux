import React from 'react';
import { useWallet } from '../state/WalletProvider';

export function LeftSidebar() {
	const wallet = useWallet();
	return (
		<aside>
			{/* ...existing content... */}
			<div className="wallet">
				<span>Balance: {wallet.getBalance()} coins</span>
			</div>
			{/* ...existing content... */}
		</aside>
	);
}