// components/TransactionList.tsx
// Danh sách giao dịch sử dụng FlashList

import React from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { FlashList } from "@shopify/flash-list";

import TransactionItem, { TransactionType } from "./TransactionItem";
import Typo from "./Typo";
import { colors, spacing, radius } from "../constants/theme";
import { scale, verticalScale } from "../utils/styling";
import { Receipt } from "phosphor-react-native";

interface TransactionListProps {
  data: TransactionType[];
  loading?: boolean;
  title?: string;
  emptyMessage?: string;
  onItemPress?: (item: TransactionType) => void;
  ListHeaderComponent?: React.ReactElement;
}

const TransactionList: React.FC<TransactionListProps> = ({
  data,
  loading = false,
  title = "Giao dịch gần đây",
  emptyMessage = "Chưa có giao dịch nào.\nHãy thêm giao dịch đầu tiên!",
  onItemPress,
  ListHeaderComponent,
}) => {
  // Render từng item
  const renderItem = ({ item, index }: { item: TransactionType; index: number }) => (
    <TransactionItem item={item} index={index} onPress={onItemPress} />
  );

  // Empty state component
  const EmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Receipt size={scale(50)} color={colors.neutral600} weight="thin" />
      <Typo
        size={14}
        color={colors.neutral400}
        textAlign="center"
        style={styles.emptyText}
      >
        {emptyMessage}
      </Typo>
    </View>
  );

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Header component with title
  const HeaderComponent = () => (
    <View>
      {ListHeaderComponent}
      {title && (
        <View style={styles.titleContainer}>
          <Typo size={18} fontWeight="700" color={colors.text}>
            {title}
          </Typo>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlashList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        estimatedItemSize={76}
        ListHeaderComponent={HeaderComponent}
        ListEmptyComponent={EmptyComponent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: verticalScale(200),
  },
  listContent: {
    paddingBottom: verticalScale(100),
  },
  titleContainer: {
    marginBottom: spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(50),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: verticalScale(50),
  },
  emptyText: {
    marginTop: spacing.md,
  },
});

export default TransactionList;
