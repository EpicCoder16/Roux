import { useWallet } from '../state/WalletProvider';

export default function Navbar(props) {
	const wallet = useWallet();

	return (
		<nav>
			{/* ...existing markup... */}
			<div className="coins-display">
				{/* canonical single source of truth */}
				<span>🪙 {wallet.getBalance()}</span>
			</div>
			{/* ...existing markup... */}
		</nav>
	);
}