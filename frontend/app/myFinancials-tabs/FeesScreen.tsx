import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import CustomBackButton from '@/components/CustomBackButton';

export default function FeesScreen() {
    const feeData = [
        { description: "Tuition", amount: 2890.75 },
        { description: "Student Activity Fee", amount: 125.50 },
        { description: "Technology Fee", amount: 200.00 },
        { description: "Library Fee", amount: 75.00 },
        { description: "Recreation Fee", amount: 150.00 },
        { description: "Health Services Fee", amount: 100.00 },
        { description: "Parking Pass", amount: 175.00 },
        { description: "Lab Fee", amount: 125.00 }
    ];

    const totalAmount = feeData.reduce((sum, fee) => sum + fee.amount, 0);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.backButtonContainer}>
                <CustomBackButton text="Dashboard" />
            </View>
            <Text style={styles.title}>Your Fees</Text>

            <View style={styles.termContainer}>
                <Text style={styles.termTitle}>Fall 2025</Text>
                <Text style={styles.termSubtitle}>Fee Summary</Text>
            </View>

            <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.feesContainer}>
                    {feeData.map((fee, index) => (
                        <View key={index} style={styles.feeItem}>
                            <Text style={styles.feeDescription}>{fee.description}</Text>
                            <Text style={styles.feeAmount}>${fee.amount.toFixed(2)}</Text>
                        </View>
                    ))}

                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>Total Amount Due</Text>
                        <Text style={styles.totalAmount}>${totalAmount.toFixed(2)}</Text>
                    </View>
                </View>

                <View style={styles.dueDateContainer}>
                    <Text style={styles.dueDateLabel}>Payment Due Date</Text>
                    <Text style={styles.dueDate}>September 15, 2025</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2f2f7',
    },
    backButtonContainer: {
        paddingLeft: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0B335E',
        textAlign: 'center',
        marginBottom: 20,
        marginTop: 8,
    },
    termContainer: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        alignItems: 'center',
    },
    termTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#0B335E',
        marginBottom: 4,
    },
    termSubtitle: {
        fontSize: 16,
        color: '#6b7280',
        fontWeight: '500',
    },
    scrollContainer: {
        flex: 1,
    },
    feesContainer: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    feeItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    feeDescription: {
        fontSize: 16,
        color: '#0B335E',
        fontWeight: '500',
        flex: 1,
    },
    feeAmount: {
        fontSize: 16,
        color: '#02B3CE',
        fontWeight: '600',
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        marginTop: 8,
        borderTopWidth: 2,
        borderTopColor: '#e5e7eb',
    },
    totalLabel: {
        fontSize: 18,
        color: '#0B335E',
        fontWeight: '700',
    },
    totalAmount: {
        fontSize: 20,
        color: '#0B335E',
        fontWeight: '800',
    },
    dueDateContainer: {
        backgroundColor: '#BBCD20',
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        alignItems: 'center',
    },
    dueDateLabel: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '600',
        marginBottom: 4,
    },
    dueDate: {
        fontSize: 18,
        color: '#FFFFFF',
        fontWeight: '700',
    },
});