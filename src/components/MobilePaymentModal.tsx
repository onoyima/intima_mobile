import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, ActivityIndicator, Alert, Linking } from 'react-native';
import { Paystack } from 'react-native-paystack-webview';
import api from '@/lib/api';
// import { StripeProvider, useStripe } from '@stripe/stripe-react-native';

// NOTE: For Stripe, wrap your App root with <StripeProvider publishableKey="...">
// Here we assume it is provided at the root level.

interface PaymentModalProps {
  amount: number;
  userEmail: string;
  isVisible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function MobilePaymentModal({ amount, userEmail, isVisible, onClose, onSuccess }: PaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<'stripe' | 'paystack'>('stripe');
//   const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const handlePaystackSuccess = async (res: any) => {
    // Verify on backend
    try {
      setLoading(true);
      const response = await api.post("/api/wallet/deposit/paystack/verify", { reference: res.reference });
      setLoading(false);
      Alert.alert("Success", `Deposit of ${amount} credits successful.`);
      onSuccess();
      onClose();
    } catch (e) {
      setLoading(false);
      Alert.alert("Error", "Payment verification failed.");
    }
  };

  const handleStripePayment = async () => {
      Alert.alert("Stripe", "Stripe implementation requires native configuration. Enable it in app.json.");
      // Real implementation would be:
      // 1. Fetch paymentIntent client secret from backend
      // 2. await initPaymentSheet({ paymentIntentClientSecret: secret, merchantDisplayName: 'Intima' });
      // 3. const { error } = await presentPaymentSheet();
      // 4. if (error) Alert.alert(...) else onSuccess();
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
            <View style={styles.header}>
                <Text style={styles.title}>Complete Purchase</Text>
                <TouchableOpacity onPress={onClose}>
                    <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.tabContainer}>
                <TouchableOpacity 
                    style={[styles.tab, method === 'stripe' && styles.activeTab]}
                    onPress={() => setMethod('stripe')}
                >
                    <Text style={[styles.tabText, method === 'stripe' && styles.activeTabText]}>Stripe</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.tab, method === 'paystack' && styles.activeTabPaystack]}
                    onPress={() => setMethod('paystack')}
                >
                    <Text style={[styles.tabText, method === 'paystack' && styles.activeTabTextPaystack]}>Paystack</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <Text style={styles.amountText}>
                    {method === 'stripe' ? `$${amount}` : `₦${(amount * 1500).toLocaleString()}`}
                </Text>
                <Text style={styles.summaryText}>
                    Purchasing {amount} Credits for your Intima Wallet.
                </Text>

                {method === 'stripe' && (
                    <TouchableOpacity style={styles.stripeBtn} onPress={handleStripePayment}>
                        <Text style={styles.btnText}>Pay with Stripe</Text>
                    </TouchableOpacity>
                )}

                {method === 'paystack' && (
                     <View style={{ height: 45, width: '100%', borderRadius: 12, overflow: 'hidden' }}>
                        <Paystack  
                            paystackKey="pk_test_mock" // Replace with real key
                            amount={amount * 1500}
                            billingEmail={userEmail}
                            currency='NGN'
                            activityIndicatorColor="green"
                            onCancel={(e) => {
                                // handle response here
                            }}
                            onSuccess={(res) => {
                                handlePaystackSuccess(res);
                            }}
                            autoStart={false}
                            renderButton={(onPress) => (
                                <TouchableOpacity style={styles.paystackBtn} onPress={onPress}>
                                    <Text style={styles.btnTextPaystack}>Pay with Paystack</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}
            </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#1a1a1a', // Dark theme card
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeText: {
    fontSize: 24,
    color: 'rgba(255,255,255,0.5)',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#635BFF', // Stripe Blurple
  },
  activeTabPaystack: {
    backgroundColor: '#00C3F7', // Paystack Blue
  },
  tabText: {
    color: 'rgba(255,255,255,0.5)',
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#fff',
  },
  activeTabTextPaystack: {
    color: '#000',
  },
  content: {
    alignItems: 'center',
  },
  amountText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  summaryText: {
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginBottom: 32,
  },
  stripeBtn: {
    width: '100%',
    backgroundColor: '#635BFF',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  paystackBtn: {
    width: '100%',
    backgroundColor: '#00C3F7',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  btnTextPaystack: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
