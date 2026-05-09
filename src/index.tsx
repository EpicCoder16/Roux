import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import { WalletProvider, DevWalletTools } from './state/WalletProvider';

ReactDOM.render(
	<React.StrictMode>
		<WalletProvider>
			<App />
			{/* Optional dev tools — drop into UI for quick testing */}
			<div style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 9999 }}>
				<DevWalletTools />
			</div>
		</WalletProvider>
	</React.StrictMode>,
	document.getElementById('root')
);