import React, { useState, useEffect } from 'react';
import { useWallet } from '../state/WalletProvider';

// assume recipe prop or fetched recipe includes id and rewardCoins
export default function RecipeFinish({ recipe }) {
	// recipe: { id: string, title: string, rewardCoins?: number, ... }
	const wallet = useWallet();
	const [earned, setEarned] = useState<number | null>(null);

	useEffect(() => {
		// when this screen mounts, attempt to award coins (idempotent)
		const reward = recipe.rewardCoins ?? 0;
		const res = wallet.earnForRecipeIfEligible(String(recipe.id), reward);
		setEarned(res.earned);
		// res.alreadyCompleted can be used for analytics or UI
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [recipe.id]);

	return (
		<div>
			<h2>Finished: {recipe.title}</h2>
			{/* ...existing UI ... */}
			<div className="finish-coins">
				{earned === null ? (
					<p>Processing reward...</p>
				) : earned > 0 ? (
					<p>You earned +{earned} coins</p>
				) : (
					<p>Already completed — +0 coins</p>
				)}
			</div>
			{/* ...existing UI ... */}
		</div>
	);
}