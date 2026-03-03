// src/app/(modals)/transactionModal.tsx
// Modal thêm/sửa giao dịch với Dropdown

import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Dropdown } from "react-native-element-dropdown";
import {
  X,
  Trash,
  Calendar,
  CaretDown,
} from "phosphor-react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";

import ModalWrapper from "../../../components/ModalWrapper";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import Typo from "../../../components/Typo";
import ImageUpload from "../../../components/ImageUpload";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { ImageFile } from "../../../services/imageService";
import {
  createOrUpdateTransaction,
  deleteTransaction,
  TransactionData,
} from "../../../services/transactionService";
import { WalletType, formatCurrency } from "../../../services/walletService";
import {
  expenseCategories,
  incomeCategories,
  transactionTypes,
  getCategoryByValue,
} from "../../../constants/data";
import useFetchData from "../../../hooks/useFetchData";
import { where, orderBy } from "firebase/firestore";

// ============ Types ============
interface TransactionState {
  type: "income" | "expense";
  amount: string;
  category: string;
  description: string;
  walletId: string;
  date: Date;
  image: ImageFile;
}

interface DropdownItem {
  label: string;
  value: string;
}

// ============ Component ============
const TransactionModal = () => {
  const router = useRouter();
  const { user } = useAuth();

  // Lấy params từ router (dữ liệu giao dịch cũ nếu đang sửa)
  const params = useLocalSearchParams();
  const oldTransaction = {
    id: params.id as string | undefined,
    type: params.type as "income" | "expense" | undefined,
    amount: params.amount as string | undefined,
    category: params.category as string | undefined,
    description: params.description as string | undefined,
    walletId: params.walletId as string | undefined,
    date: params.date as string | undefined,
    image: params.image as string | undefined,
  };
  const isEditing = !!oldTransaction?.id;

  // State
  const [isLoading, setIsLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [transaction, setTransaction] = useState<TransactionState>({
    type: "expense",
    amount: "",
    category: "",
    description: "",
    walletId: "",
    date: new Date(),
    image: null,
  });

  // Fetch danh sách ví
  const { data: wallets } = useFetchData<WalletType>("wallets", [
    where("userId", "==", user?.uid || ""),
    orderBy("created", "desc"),
  ]);

  // Chuyển đổi wallets thành format cho dropdown
  const walletOptions: DropdownItem[] = useMemo(() => {
    return wallets.map((wallet) => ({
      label: `${wallet.name} (${formatCurrency(wallet.amount)})`,
      value: wallet.id,
    }));
  }, [wallets]);

  // Danh sách category dựa trên type
  const categoryOptions: DropdownItem[] = useMemo(() => {
    const categories =
      transaction.type === "expense" ? expenseCategories : incomeCategories;
    return categories.map((cat) => ({
      label: cat.label,
      value: cat.value,
    }));
  }, [transaction.type]);

  // Load dữ liệu cũ nếu đang sửa
  useEffect(() => {
    if (isEditing && oldTransaction) {
      setTransaction({
        type: oldTransaction.type || "expense",
        amount: oldTransaction.amount || "",
        category: oldTransaction.category || "",
        description: oldTransaction.description || "",
        walletId: oldTransaction.walletId || "",
        date: oldTransaction.date ? new Date(oldTransaction.date) : new Date(),
        image: oldTransaction.image || null,
      });
    }
  }, []);

  // Auto select ví đầu tiên nếu chưa chọn
  useEffect(() => {
    if (!transaction.walletId && wallets.length > 0) {
      setTransaction((prev) => ({ ...prev, walletId: wallets[0].id }));
    }
  }, [wallets]);

  // Reset category khi đổi type
  useEffect(() => {
    const currentCategory = getCategoryByValue(transaction.category);
    if (currentCategory && currentCategory.type !== transaction.type) {
      setTransaction((prev) => ({ ...prev, category: "" }));
    }
  }, [transaction.type]);

  // Đóng modal
  const handleClose = () => {
    router.back();
  };

  // Format date hiển thị
  const formatDateDisplay = (date: Date) => {
    return date.toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Xử lý chọn ngày - Đa nền tảng
  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    // Trên Android: đóng picker sau khi chọn hoặc cancel
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setTransaction((prev) => ({ ...prev, date: selectedDate }));
    }
  };

  // Đóng DatePicker trên iOS
  const closeDatePickerIOS = () => {
    setShowDatePicker(false);
  };

  // Xử lý lưu giao dịch
  const handleSubmit = async () => {
    // Validation
    if (!user?.uid) {
      Alert.alert("Lỗi", "Vui lòng đăng nhập để tiếp tục");
      return;
    }

    if (!transaction.walletId) {
      Alert.alert("Thiếu thông tin", "Vui lòng chọn ví");
      return;
    }

    if (!transaction.date) {
      Alert.alert("Thiếu thông tin", "Vui lòng chọn ngày");
      return;
    }

    // Kiểm tra số tiền - chỉ cho phép số
    const numericAmount = transaction.amount.replace(/[^0-9]/g, "");
    if (!numericAmount || parseInt(numericAmount) <= 0) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập số tiền hợp lệ");
      return;
    }

    // Nếu là expense thì phải chọn category
    if (transaction.type === "expense" && !transaction.category) {
      Alert.alert("Thiếu thông tin", "Vui lòng chọn danh mục cho chi tiêu");
      return;
    }

    setIsLoading(true);

    try {
      const transactionData: TransactionData = {
        id: oldTransaction?.id,
        type: transaction.type,
        amount: parseInt(numericAmount),
        category: transaction.category || "other_income",
        description: transaction.description,
        walletId: transaction.walletId,
        date: transaction.date,
        image: transaction.image,
      };

      console.log("Transaction Data:", transactionData);

      const result = await createOrUpdateTransaction(user.uid, transactionData);

      if (result.success) {
        Alert.alert(
          "Thành công",
          `Giao dịch đã được ${isEditing ? "cập nhật" : "thêm"} thành công!`,
          [{ text: "OK", onPress: handleClose }]
        );
      } else {
        Alert.alert("Lỗi", result.error || "Có lỗi xảy ra");
      }
    } catch (error: any) {
      Alert.alert("Lỗi", error.message || "Không thể lưu giao dịch");
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý xóa giao dịch
  const handleDelete = () => {
    if (!oldTransaction?.id) return;

    Alert.alert(
      "Xác nhận xóa",
      "Bạn có chắc chắn muốn xóa giao dịch này?\nSố dư ví sẽ được cập nhật lại.",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              const result = await deleteTransaction(oldTransaction.id!);
              if (result.success) {
                Alert.alert("Thành công", "Giao dịch đã được xóa!", [
                  { text: "OK", onPress: handleClose },
                ]);
              } else {
                Alert.alert("Lỗi", result.error || "Không thể xóa giao dịch");
              }
            } catch (error: any) {
              Alert.alert("Lỗi", error.message || "Không thể xóa giao dịch");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  // Handle image select
  const handleImageSelect = (asset: ImagePicker.ImagePickerAsset) => {
    setTransaction((prev) => ({ ...prev, image: asset }));
  };

  // Handle image clear
  const handleImageClear = () => {
    setTransaction((prev) => ({ ...prev, image: null }));
  };

  // Render dropdown item
  const renderDropdownItem = (item: DropdownItem) => {
    return (
      <View style={styles.dropdownItem}>
        <Typo size={14} color={colors.text}>
          {item.label}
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
            {isEditing ? "Sửa giao dịch" : "Thêm giao dịch"}
          </Typo>

          {isEditing ? (
            <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
              <Trash size={24} color={colors.error} weight="bold" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: scale(44) }} />
          )}
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Transaction Type Dropdown */}
            <Animated.View entering={FadeInDown.delay(100).springify()}>
              <View style={styles.inputLabel}>
                <Typo size={14} color={colors.neutral400}>
                  Loại giao dịch
                </Typo>
              </View>
              <Dropdown
                style={[
                  styles.dropdown,
                  transaction.type === "expense"
                    ? styles.dropdownExpense
                    : styles.dropdownIncome,
                ]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                containerStyle={styles.dropdownContainer}
                itemTextStyle={styles.itemTextStyle}
                activeColor={colors.neutral100}
                data={transactionTypes}
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder="Chọn loại"
                value={transaction.type}
                onChange={(item) => {
                  setTransaction((prev) => ({
                    ...prev,
                    type: item.value as "income" | "expense",
                  }));
                }}
                renderRightIcon={() => (
                  <CaretDown size={20} color={colors.neutral400} />
                )}
                renderItem={renderDropdownItem}
              />
            </Animated.View>

            {/* Amount Input */}
            <Animated.View entering={FadeInDown.delay(150).springify()}>
              <View style={styles.inputLabel}>
                <Typo size={14} color={colors.neutral400}>
                  Số tiền
                </Typo>
              </View>
              <Input
                placeholder="0"
                value={transaction.amount}
                onChangeText={(text) => {
                  // Chỉ cho phép nhập số (Regex validation)
                  const numericValue = text.replace(/[^0-9]/g, "");
                  setTransaction((prev) => ({ ...prev, amount: numericValue }));
                }}
                keyboardType="numeric"
              />
            </Animated.View>

            {/* Wallet Dropdown */}
            <Animated.View entering={FadeInDown.delay(200).springify()}>
              <View style={styles.inputLabel}>
                <Typo size={14} color={colors.neutral400}>
                  Chọn ví
                </Typo>
              </View>
              <Dropdown
                style={styles.dropdown}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                containerStyle={styles.dropdownContainer}
                itemTextStyle={styles.itemTextStyle}
                activeColor={colors.neutral100}
                data={walletOptions}
                maxHeight={250}
                labelField="label"
                valueField="value"
                placeholder="Chọn ví"
                value={transaction.walletId}
                onChange={(item) => {
                  setTransaction((prev) => ({ ...prev, walletId: item.value }));
                }}
                renderRightIcon={() => (
                  <CaretDown size={20} color={colors.neutral400} />
                )}
                renderItem={renderDropdownItem}
              />
            </Animated.View>

            {/* Category Dropdown - Chỉ hiển thị khi type = expense */}
            {transaction.type === "expense" && (
              <Animated.View entering={FadeInDown.delay(250).springify()}>
                <View style={styles.inputLabel}>
                  <Typo size={14} color={colors.neutral400}>
                    Danh mục
                  </Typo>
                </View>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  containerStyle={styles.dropdownContainer}
                  itemTextStyle={styles.itemTextStyle}
                  activeColor={colors.neutral100}
                  data={categoryOptions}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Chọn danh mục"
                  value={transaction.category}
                  onChange={(item) => {
                    setTransaction((prev) => ({ ...prev, category: item.value }));
                  }}
                  renderRightIcon={() => (
                    <CaretDown size={20} color={colors.neutral400} />
                  )}
                  renderItem={renderDropdownItem}
                />
              </Animated.View>
            )}

            {/* Income Category Dropdown */}
            {transaction.type === "income" && (
              <Animated.View entering={FadeInDown.delay(250).springify()}>
                <View style={styles.inputLabel}>
                  <Typo size={14} color={colors.neutral400}>
                    Nguồn thu nhập
                  </Typo>
                </View>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  containerStyle={styles.dropdownContainer}
                  itemTextStyle={styles.itemTextStyle}
                  activeColor={colors.neutral100}
                  data={categoryOptions}
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Chọn nguồn thu"
                  value={transaction.category}
                  onChange={(item) => {
                    setTransaction((prev) => ({ ...prev, category: item.value }));
                  }}
                  renderRightIcon={() => (
                    <CaretDown size={20} color={colors.neutral400} />
                  )}
                  renderItem={renderDropdownItem}
                />
              </Animated.View>
            )}

            {/* Date Picker */}
            <Animated.View entering={FadeInDown.delay(300).springify()}>
              <View style={styles.inputLabel}>
                <Typo size={14} color={colors.neutral400}>
                  Ngày giao dịch
                </Typo>
              </View>
              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Calendar size={scale(20)} color={colors.neutral400} />
                <Typo
                  size={14}
                  color={colors.text}
                  style={{ marginLeft: spacing.sm, flex: 1 }}
                >
                  {formatDateDisplay(transaction.date)}
                </Typo>
                <CaretDown size={20} color={colors.neutral400} />
              </TouchableOpacity>

              {/* DateTimePicker - Platform specific */}
              {showDatePicker && (
                <View>
                  <DateTimePicker
                    value={transaction.date}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onDateChange}
                    maximumDate={new Date()}
                    textColor={colors.text}
                  />
                  {/* Nút OK cho iOS */}
                  {Platform.OS === "ios" && (
                    <TouchableOpacity
                      style={styles.datePickerOKButton}
                      onPress={closeDatePickerIOS}
                    >
                      <Typo size={14} fontWeight="600" color={colors.primary}>
                        Xong
                      </Typo>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </Animated.View>

            {/* Description Input */}
            <Animated.View entering={FadeInDown.delay(350).springify()}>
              <View style={styles.inputLabel}>
                <Typo size={14} color={colors.neutral400}>
                  Mô tả (tùy chọn)
                </Typo>
              </View>
              <Input
                placeholder="Nhập mô tả giao dịch..."
                value={transaction.description}
                onChangeText={(text) =>
                  setTransaction((prev) => ({ ...prev, description: text }))
                }
                multiline
                numberOfLines={3}
              />
            </Animated.View>

            {/* Image Upload */}
            <Animated.View entering={FadeInDown.delay(400).springify()}>
              <View style={styles.inputLabel}>
                <Typo size={14} color={colors.neutral400}>
                  Hình ảnh hóa đơn (tùy chọn)
                </Typo>
              </View>
              <ImageUpload
                file={transaction.image}
                onSelect={handleImageSelect}
                onClear={handleImageClear}
                placeholder="Thêm hình ảnh hóa đơn"
              />
            </Animated.View>

            {/* Save Button */}
            <Animated.View
              entering={FadeInDown.delay(450).springify()}
              style={styles.buttonContainer}
            >
              <Button
                onPress={handleSubmit}
                loading={isLoading}
                style={{
                  backgroundColor:
                    transaction.type === "expense"
                      ? colors.error
                      : colors.primary,
                }}
              >
                <Typo size={16} fontWeight="700" color={colors.white}>
                  {isEditing ? "Cập nhật" : "Thêm giao dịch"}
                </Typo>
              </Button>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ModalWrapper>
  );
};

// ============ Styles ============
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral200,
  },
  closeButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.full,
    backgroundColor: colors.neutral100,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.full,
    backgroundColor: colors.neutral100,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: spacing.lg,
    paddingBottom: verticalScale(100),
  },
  // Input Label
  inputLabel: {
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  // Dropdown Styles
  dropdown: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.neutral200,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    height: verticalScale(54),
  },
  dropdownExpense: {
    borderWidth: 1,
    borderColor: colors.error,
  },
  dropdownIncome: {
    borderWidth: 1,
    borderColor: colors.primary,
  },
  placeholderStyle: {
    color: colors.neutral500,
    fontSize: 14,
  },
  selectedTextStyle: {
    color: colors.text,
    fontSize: 14,
  },
  dropdownContainer: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.neutral200,
    marginTop: spacing.xs,
  },
  itemTextStyle: {
    color: colors.text,
    fontSize: 14,
  },
  dropdownItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  // Date Picker Button
  datePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.neutral200,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    height: verticalScale(54),
  },
  datePickerOKButton: {
    alignItems: "center",
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    backgroundColor: colors.neutral100,
    borderRadius: radius.md,
  },
  // Button Container
  buttonContainer: {
    marginTop: spacing.xl,
  },
});

export default TransactionModal;
