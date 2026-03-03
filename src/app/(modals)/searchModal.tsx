// src/app/(modals)/searchModal.tsx
// Modal tìm kiếm giao dịch

import React, { useState, useMemo } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { FlashList } from "@shopify/flash-list";
import { X, MagnifyingGlass, Receipt } from "phosphor-react-native";
import { where, orderBy } from "firebase/firestore";

import ModalWrapper from "../../../components/ModalWrapper";
import Typo from "../../../components/Typo";
import TransactionItem from "../../../components/TransactionItem";
import Loading from "../../../components/Loading";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import useFetchData from "../../../hooks/useFetchData";
import { TransactionType } from "../../../components/TransactionItem";
import { getCategoryByValue } from "../../../constants/data";

const SearchModal = () => {
  const router = useRouter();
  const { user } = useAuth();

  // State tìm kiếm
  const [search, setSearch] = useState("");

  // Fetch TẤT CẢ giao dịch (không có limit)
  const { data: allTransactions, loading } = useFetchData<TransactionType>(
    "transactions",
    user?.uid
      ? [where("userId", "==", user.uid), orderBy("date", "desc")]
      : []
  );

  // Logic lọc giao dịch
  const filteredTransactions = useMemo(() => {
    // Chỉ bắt đầu lọc khi có ít nhất 2 ký tự
    if (search.length <= 1) {
      return allTransactions;
    }

    const keyword = search.toLowerCase().trim();

    return allTransactions.filter((transaction) => {
      // Lấy tên category từ value
      const category = getCategoryByValue(transaction.category);
      const categoryName = category?.label?.toLowerCase() || "";

      // Các trường cần tìm kiếm
      const type = transaction.type.toLowerCase();
      const description = transaction.description?.toLowerCase() || "";

      // Kiểm tra từ khóa xuất hiện trong bất kỳ trường nào
      return (
        categoryName.includes(keyword) ||
        type.includes(keyword) ||
        description.includes(keyword)
      );
    });
  }, [allTransactions, search]);

  // Đóng modal
  const handleClose = () => {
    router.back();
  };

  // Xử lý bấm vào giao dịch
  const handleTransactionPress = (item: TransactionType) => {
    router.push({
      pathname: "/(modals)/transactionModal",
      params: {
        id: item.id,
        type: item.type,
        amount: item.amount.toString(),
        category: item.category,
        description: item.description || "",
        walletId: item.walletId,
        date: item.date.toISOString(),
        image: item.image || "",
      },
    });
  };

  // Render item cho FlashList
  const renderItem = ({ item, index }: { item: TransactionType; index: number }) => (
    <TransactionItem
      item={item}
      index={index}
      onPress={handleTransactionPress}
    />
  );

  // Empty state component
  const renderEmptyState = () => {
    if (loading) return null;

    return (
      <View style={styles.emptyState}>
        <Receipt size={scale(60)} color={colors.neutral600} weight="thin" />
        <Typo
          size={16}
          fontWeight="600"
          color={colors.neutral500}
          style={styles.emptyTitle}
        >
          {search.length > 1
            ? "Không tìm thấy kết quả"
            : "Nhập từ khóa để tìm kiếm"}
        </Typo>
        <Typo size={14} color={colors.neutral400} textAlign="center">
          {search.length > 1
            ? `Không có giao dịch nào khớp với "${search}"`
            : "Tìm theo danh mục, loại giao dịch hoặc mô tả"}
        </Typo>
      </View>
    );
  };

  return (
    <ModalWrapper>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <X size={24} color={colors.text} weight="bold" />
          </TouchableOpacity>

          <Typo size={18} fontWeight="700" color={colors.text}>
            Tìm kiếm
          </Typo>

          <View style={{ width: scale(44) }} />
        </View>

        {/* Search Input */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.searchContainer}
        >
          <View style={styles.searchInputWrapper}>
            <MagnifyingGlass
              size={scale(20)}
              color={colors.neutral400}
              weight="bold"
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm giao dịch..."
              placeholderTextColor={colors.neutral500}
              value={search}
              onChangeText={setSearch}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
            />
            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch("")}
                style={styles.clearButton}
              >
                <X size={scale(18)} color={colors.neutral400} weight="bold" />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>

        {/* Search Hint */}
        {search.length > 0 && search.length <= 1 && (
          <Animated.View
            entering={FadeInDown.delay(150).springify()}
            style={styles.hintContainer}
          >
            <Typo size={12} color={colors.neutral500}>
              Nhập ít nhất 2 ký tự để tìm kiếm
            </Typo>
          </Animated.View>
        )}

        {/* Results Count */}
        {search.length > 1 && !loading && (
          <Animated.View
            entering={FadeInDown.delay(150).springify()}
            style={styles.resultsCount}
          >
            <Typo size={13} color={colors.neutral400}>
              Tìm thấy {filteredTransactions.length} kết quả
            </Typo>
          </Animated.View>
        )}

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingContainer}>
            <Loading />
          </View>
        )}

        {/* Results List */}
        {!loading && (
          <View style={styles.listContainer}>
            <FlashList
              data={filteredTransactions}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={renderEmptyState}
            />
          </View>
        )}
      </View>
    </ModalWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  closeButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.lg,
    backgroundColor: colors.neutral100,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.neutral200,
    paddingHorizontal: spacing.md,
    height: verticalScale(50),
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: scale(15),
    color: colors.text,
    paddingVertical: 0,
  },
  clearButton: {
    padding: spacing.xs,
  },
  hintContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  resultsCount: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingBottom: verticalScale(100),
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: verticalScale(80),
    gap: spacing.sm,
  },
  emptyTitle: {
    marginTop: spacing.md,
  },
});

export default SearchModal;
