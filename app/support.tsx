import { delay, getInputText } from "@/utils";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Link, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Bot from "./components/Bot";
import FeedbackModal from "./components/FeedbackModal";
import InputModal from "./components/InputModal";
import TypingIndicator from "./components/TypingIndicator";
import User from "./components/User";

const initialState: MessagesType = {
  type: "bot",
  message: "How may i help you today?",
  options: [
    {
      id: "orders_related",
      name: "Orders Related",
    },
    {
      id: "offers_coupons",
      name: "Offers/Coupons",
    },
    {
      id: "payments_refunds",
      name: "Payments/Refunds",
    },
    {
      id: "return_replacement",
      name: "Return/Replacement",
    },
  ],
};

export interface MessagesType {
  type: "bot" | "user";
  message: string;
  options?: { id: string; name: string; category?: string }[];
}

const Support = () => {
  const [messages, setMessages] = useState<MessagesType[]>([initialState]);
  const [loading, setLoading] = useState<boolean>(false);
  const [showFeedback, setShowFeedBack] = useState<boolean>(false);
  const [showInputModal, setShowInputModal] = useState({
    value: false,
    type: "product_not_available",
  });

  const [value, setValue] = useState<string>("");
  const [uploadImage, setUploadImage] = useState<string>("");

  const router = useRouter();

  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleUpload = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      quality: 0.7,
    });

    if (!result.canceled) {
      const fileUri = result.assets[0].uri;
      console.log(result.assets[0]);
      const formData = new FormData();
      formData.append(
        "image",
        JSON.stringify({
          uri: fileUri,
          name: "damage.jpg",
          type: "image/jpeg",
        })
      );
      setUploadImage(fileUri);
      setMessages((prev) => [
        ...prev,
        { type: "user", message: `${result.assets[0].fileName}` },
      ]);
    }
  };

  const handleSubmit = async () => {
    if (showInputModal.type === "enter_wrong_item_name") {
      handleClickQuery({
        id: "wrong_item",
        name: value,
        category: "wrong_item",
        next_step: "choose_resolution",
      });
    } else {
      const userQuery: MessagesType = {
        type: "user",
        message: value,
      };

      setMessages((prev) => [...prev, userQuery]);

      const botMessage: MessagesType = {
        type: "bot",
        message:
          "Thank you for sharing your valuable feedback with us. We will take this up with our internal teams for you. Thank you for choosing zippy!",
      };

      await delay(300);
      setMessages((prev) => [...prev, botMessage]);
    }

    setShowInputModal({
      value: false,
      type: "",
    });
    // await delay(3000);
  };

  const handleClickQuery = async (option: {
    id: string;
    name: string;
    orderId?: string;
    category?: string;
    next_step?: string;
  }) => {
    // home
    // const BASE_URL="http://10.207.105.9:8000/api"
    // work
    const BASE_URL = "https://chatbot-backend-murex-delta.vercel.app/api";

    if (option.id === "show_available_offers") {
      router.push("/offerspage");
      return;
    }

    const userQuery: MessagesType = {
      type: "user",
      message: option.name,
    };

    setMessages((prev) => [...prev, userQuery]);
    await delay(300);
    setLoading(true);

    // Check for end conversation
    if (option.id === "end_conversation") {
      const botMessage: MessagesType = {
        type: "bot",
        message: "This conversation has been ended",
      };
      await delay(300);
      setMessages((prev) => [...prev, botMessage]);
      setLoading(false);
      await delay(500);
      setShowFeedBack(true);

      return;
    }

    if (option.id === "main_menu") {
      await delay(500);
      setMessages((prev) => [...prev, initialState]);
      setLoading(false);
      return;
    }

    // console.log("option", option);

    if (option.id === "damaged_item" || option.category === "damaged_item") {
      console.log("damaged_item", option);
      if (option.id === "upload_image") {
        handleUpload();
      }
      try {
        const response = await fetch(`${BASE_URL}/damaged_item`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_step: option.next_step || "show_delivered_orders",
            orderId: option.id,
          }),
        });
        const data = await response.json();
        const botMessage = {
          type: "bot",
          ...data,
        };
        await delay(3000);
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
        return;
      } catch (error) {}
    }

    if (option.id === "wrong_item" || option.category === "wrong_item") {
      if (option.id === "enter_wrong_item_name") {
        await delay(300);
        setShowInputModal({
          value: true,
          type: "enter_wrong_item_name",
        });
        setLoading(false);
        return;
      }
      if (option.id === "upload_image") {
        handleUpload();
      }
      try {
        const response = await fetch(`${BASE_URL}/wrong_item`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_step: option.next_step || "show_delivered_orders",
            orderId: option.id,
          }),
        });
        const data = await response.json();
        const botMessage = {
          type: "bot",
          ...data,
        };
        await delay(3000);
        setMessages((prev) => [...prev, botMessage]);
        setLoading(false);
        return;
      } catch (error) {}
    }

    if (option.id === "cancel_order") {
      const res = await fetch(`${BASE_URL}/orders/active`);
      const orders = await res.json();

      // Show orders as clickable buttons
      const orderOptions = orders.map((order: any) => ({
        id: order.id,
        name: `${order.id} - ${order.items.join(", ")}`,
        category: "cancel_order",
      }));

      const botMessage: MessagesType = {
        type: "bot",
        message: "Please select the order you want to cancel",
        options: orderOptions,
      };
      // await delay(300);
      // setLoading(true);
      await delay(3000);
      setMessages((prev) => [...prev, botMessage]);
      setLoading(false);
      return;
    }

    if (option.id.startsWith("OD") && option.category === "cancel_order") {
      const botMessage: MessagesType = {
        type: "bot",
        message: `Are you sure you want to cancel?`,
        options: [
          {
            id: "yes",
            name: "Yes",
            category: option.id,
          },
          {
            id: "no",
            name: "No",
            category: option.id,
          },
        ],
      };

      await delay(3000);
      setMessages((prev) => [...prev, botMessage]);
      setLoading(false);
      return;
    }

    if (option.id === "yes") {
      // Step 1: Ask for reason before cancelling
      const botMessage: MessagesType = {
        type: "bot",
        message: "Please tell us why you’d like to cancel your order.",
        options: [
          { id: "reason_wrong_item", name: "Ordered the wrong item" },
          { id: "reason_delayed", name: "Delivery taking too long" },
          { id: "reason_changed_mind", name: "Changed my mind" },
          { id: "reason_other", name: "Other reasons" },
        ],
      };

      await delay(800);
      setMessages((prev) => [...prev, botMessage]);
      setLoading(false);
      return;
    }

    if (
      option.id === "reason_wrong_item" ||
      option.id === "reason_delayed" ||
      option.id === "reason_changed_mind" ||
      option.id === "reason_other"
    ) {
      let message: string;

      switch (option.id) {
        case "reason_wrong_item":
          message = "Got it. You ordered the wrong item.";
          break;
        case "reason_delayed":
          message = "Got it. The delivery is delayed.";
          break;
        case "reason_changed_mind":
          message = "Understood. You changed your mind.";
          break;
        default:
          message = "Thank you for sharing.";
      }

      // const botMessage1: MessagesType = {
      //   type: "bot",
      //   message: `${message} We’re processing your cancellation request...`,
      // };

      await delay(1000);

      const botMessage2: MessagesType = {
        type: "bot",
        message:
          "✅ Your order has been successfully cancelled. The refund will be processed within 3–5 business days.",
      };

      // setMessages((prev) => [...prev, botMessage1]);
      await delay(1500);
      setMessages((prev) => [...prev, botMessage2]);
      setLoading(false);
      return;
    }

    // if (option.id === "yes") {
    //   // await delay(300);
    //   // setLoading(true);
    //   let botMessage: MessagesType;
    //   if (option.category === "OD1234") {
    //     botMessage = {
    //       type: "bot",
    //       message: `✅ order ${option.category} has been successfully cancelled. The refund will be processed within 3–5 business days.`,
    //     };
    //   } else {
    //     botMessage = {
    //       type: "bot",
    //       message: `Your order ${option.category} can't be cancelled. But you can return your order once delivered.`,
    //     };
    //   }

    //   await delay(3000);
    //   setMessages((prev) => [...prev, botMessage]);
    //   setLoading(false);
    //   return;
    // }

    if (option.id === "no") {
      const botMessage: MessagesType = {
        type: "bot",
        message: "No problem. Your order will continue as scheduled.",
      };
      await delay(3000);
      setMessages((prev) => [...prev, botMessage]);
      setLoading(false);
      return;
    }

    if (option.id === "product_not_available") {
      await delay(300);
      setShowInputModal({
        value: true,
        type: "product_not_available",
      });
      setLoading(false);
      return;
    }

    await delay(3000);

    let url;

    if (option.category) {
      url = `${BASE_URL}/${option.category}/${option.id}`;
    } else {
      url = `${BASE_URL}/${option.id}`;
    }

    const response = await fetch(`${url}`);
    const data = await response.json();

    const botResponse: MessagesType = {
      type: "bot",
      ...data,
    };

    setMessages((prev) => [...prev, botResponse]);
    setLoading(false);
  };

  const handle = () => {};

  // const handleClickQuery = async (option: {
  //   id: string;
  //   name: string;
  //   orderId?: string;
  //   category?: string;
  //   next_step?: string;
  // }) => {
  //   // home
  //   // const BASE_URL="http://10.207.105.9:8000/api"
  //   // work
  //   const BASE_URL = "http://192.168.54.108:8000/api";

  //   if (option.id === "show_available_offers") {
  //     router.push("/offerspage");
  //     return;
  //   }

  //   const userQuery: MessagesType = {
  //     type: "user",
  //     message: option.name,
  //   };

  //   setMessages((prev) => [...prev, userQuery]);
  //   await delay(300);
  //   setLoading(true);

  //   // Check for end conversation
  //   if (option.id === "end_conversation") {
  //     const botMessage: MessagesType = {
  //       type: "bot",
  //       message: "This conversation has been ended",
  //     };
  //     await delay(300);
  //     setMessages((prev) => [...prev, botMessage]);
  //     setLoading(false);
  //     await delay(500);
  //     setShowFeedBack(true);
  //     return;
  //   }

  //   if (option.id === "main_menu") {
  //     await delay(500);
  //     setMessages((prev) => [...prev, initialState]);
  //     setLoading(false);
  //     return;
  //   }

  //   // Handle damaged item flow
  //   if (option.id === "damaged_item" || option.category === "damaged_item") {
  //     console.log("damaged_item", option);
  //     if (option.id === "upload_image") {
  //       handleUpload();
  //     }
  //     try {
  //       const response = await fetch(`${BASE_URL}/damaged_item`, {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           current_step: option.next_step || "show_delivered_orders",
  //           orderId: option.id,
  //         }),
  //       });
  //       const data = await response.json();
  //       const botMessage = {
  //         type: "bot",
  //         ...data,
  //       };
  //       await delay(3000);
  //       setMessages((prev) => [...prev, botMessage]);
  //       setLoading(false);
  //       return;
  //     } catch (error) {
  //       console.error("Damaged item API error:", error);
  //       setLoading(false);
  //     }
  //   }

  //   // Handle wrong item flow - UNCOMMENTED AND UPDATED
  //   if (option.id === "wrong_item" || option.category === "wrong_item") {
  //     // Handle text input for wrong item details
  //     if (option.id === "enter_details") {
  //       await delay(300);
  //       setShowInputModal({
  //         value: true,
  //         type: "enter_wrong_item_name",
  //       });
  //       setLoading(false);
  //       return;
  //     }

  //     // Handle photo upload for wrong item
  //     if (option.id === "upload_photo") {
  //       handleUpload();
  //       // setLoading(false);
  //       // return;
  //     }

  //     // // Handle phone call option
  //     // if (option.id === "phone") {
  //     //   // In React Native, you can use Linking to make phone calls
  //     //   // You'll need to install and import Linking from 'react-native'
  //     //   // Linking.openURL('tel:+1-800-HELP-NOW');
  //     //   const botMessage: MessagesType = {
  //     //     type: "bot",
  //     //     message: "Opening phone dialer for +1-800-HELP-NOW",
  //     //   };
  //     //   setMessages((prev) => [...prev, botMessage]);
  //     //   setLoading(false);
  //     //   return;
  //     // }

  //     // Handle skip photo option
  //     if (option.id === "skip_photo") {
  //       // Continue to next step without photo
  //       try {
  //         const response = await fetch(`${BASE_URL}/wrong_item`, {
  //           method: "POST",
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //           body: JSON.stringify({
  //             current_step: "refund_complete",
  //             orderId: option.id || option.orderId,
  //             selected_item: option.id,
  //           }),
  //         });
  //         const data = await response.json();
  //         const botMessage = {
  //           type: "bot",
  //           ...data,
  //         };
  //         await delay(3000);
  //         setMessages((prev) => [...prev, botMessage]);
  //         setLoading(false);
  //         return;
  //       } catch (error) {
  //         console.error("Wrong item API error:", error);
  //         setLoading(false);
  //       }
  //       return;
  //     }

  //     // Main wrong item API call
  //     try {
  //       const requestBody: any = {
  //         current_step: option.next_step || "show_delivered_orders",
  //       };

  //       // Add orderId if we're past the first step
  //       if (option.next_step === "show_items") {
  //         requestBody.orderId = option.id;
  //       }

  //       // For steps after order selection, we need to pass the orderId
  //       if (option.next_step && option.next_step !== "show_delivered_orders") {
  //         // In a real app, you'd maintain state for selected order
  //         // For now, we'll use a simple approach - store it in the option
  //         requestBody.orderId = option.orderId || option.id;
  //       }

  //       // Add selected_item if we're in item selection step
  //       if (
  //         option.next_step === "specify_wrong_item" ||
  //         option.category === "wrong_item"
  //       ) {
  //         requestBody.selected_item = option.id || option.orderId;
  //       }

  //       // if (option.id === "upload_photo") {
  //       //   requestBody.current_step = "replacement_processing";
  //       // }

  //       const response = await fetch(`${BASE_URL}/wrong_item`, {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify(requestBody),
  //       });

  //       const data = await response.json();
  //       const botMessage = {
  //         type: "bot",
  //         ...data,
  //       };
  //       await delay(3000);
  //       setMessages((prev) => [...prev, botMessage]);
  //       setLoading(false);
  //       return;
  //     } catch (error) {
  //       console.error("Wrong item API error:", error);
  //       // const errorMessage: MessagesType = {
  //       //   type: "bot",
  //       //   message: "Sorry, something went wrong. Please try again.",
  //       //   options: [
  //       //     {
  //       //       id: "wrong_item",
  //       //       name: "Try Again",
  //       //       category: "wrong_item",
  //       //       next_step: "show_delivered_orders",
  //       //     },
  //       //   ],
  //       // };
  //       // setMessages((prev) => [...prev, errorMessage]);
  //       setLoading(false);
  //     }
  //   }

  //   // Rest of your existing code for cancel_order, product_not_available, etc...
  //   if (option.id === "cancel_order") {
  //     const res = await fetch(`${BASE_URL}/orders/active`);
  //     const orders = await res.json();

  //     // Show orders as clickable buttons
  //     const orderOptions = orders.map((order: any) => ({
  //       id: order.id,
  //       name: `${order.id} - ${order.items.join(", ")}`,
  //       category: "cancel_order",
  //     }));

  //     const botMessage: MessagesType = {
  //       type: "bot",
  //       message: "Please select the order you want to cancel",
  //       options: orderOptions,
  //     };
  //     await delay(3000);
  //     setMessages((prev) => [...prev, botMessage]);
  //     setLoading(false);
  //     return;
  //   }

  //   // ... rest of your existing cancel order logic
  //   if (option.id.startsWith("OD") && option.category === "cancel_order") {
  //     const botMessage: MessagesType = {
  //       type: "bot",
  //       message: `Are you sure you want to cancel?`,
  //       options: [
  //         {
  //           id: "yes",
  //           name: "Yes",
  //           category: option.id,
  //         },
  //         {
  //           id: "no",
  //           name: "No",
  //           category: option.id,
  //         },
  //       ],
  //     };

  //     await delay(3000);
  //     setMessages((prev) => [...prev, botMessage]);
  //     setLoading(false);
  //     return;
  //   }

  //   if (option.id === "yes") {
  //     // Step 1: Ask for reason before cancelling
  //     const botMessage: MessagesType = {
  //       type: "bot",
  //       message: "Please tell us why you'd like to cancel your order.",
  //       options: [
  //         { id: "reason_wrong_item", name: "Ordered the wrong item" },
  //         { id: "reason_delayed", name: "Delivery taking too long" },
  //         { id: "reason_changed_mind", name: "Changed my mind" },
  //         { id: "reason_other", name: "Other reasons" },
  //       ],
  //     };

  //     await delay(800);
  //     setMessages((prev) => [...prev, botMessage]);
  //     setLoading(false);
  //     return;
  //   }

  //   if (
  //     option.id === "reason_wrong_item" ||
  //     option.id === "reason_delayed" ||
  //     option.id === "reason_changed_mind" ||
  //     option.id === "reason_other"
  //   ) {
  //     let message: string;

  //     switch (option.id) {
  //       case "reason_wrong_item":
  //         message = "Got it. You ordered the wrong item.";
  //         break;
  //       case "reason_delayed":
  //         message = "Got it. The delivery is delayed.";
  //         break;
  //       case "reason_changed_mind":
  //         message = "Understood. You changed your mind.";
  //         break;
  //       default:
  //         message = "Thank you for sharing.";
  //     }

  //     await delay(1000);

  //     const botMessage2: MessagesType = {
  //       type: "bot",
  //       message:
  //         "✅ Your order has been successfully cancelled. The refund will be processed within 3–5 business days.",
  //     };

  //     await delay(1500);
  //     setMessages((prev) => [...prev, botMessage2]);
  //     setLoading(false);
  //     return;
  //   }

  //   if (option.id === "no") {
  //     const botMessage: MessagesType = {
  //       type: "bot",
  //       message: "No problem. Your order will continue as scheduled.",
  //     };
  //     await delay(3000);
  //     setMessages((prev) => [...prev, botMessage]);
  //     setLoading(false);
  //     return;
  //   }

  //   if (option.id === "product_not_available") {
  //     await delay(300);
  //     setShowInputModal({
  //       value: true,
  //       type: "product_not_available",
  //     });
  //     setLoading(false);
  //     return;
  //   }

  //   // Default API call for other options
  //   await delay(3000);

  //   let url;

  //   if (option.category) {
  //     url = `${BASE_URL}/${option.category}/${option.id}`;
  //   } else {
  //     url = `${BASE_URL}/${option.id}`;
  //   }

  //   const response = await fetch(`${url}`);
  //   const data = await response.json();

  //   const botResponse: MessagesType = {
  //     type: "bot",
  //     ...data,
  //   };

  //   setMessages((prev) => [...prev, botResponse]);
  //   setLoading(false);
  // };

  const renderItem = ({
    item,
    index,
  }: {
    item: MessagesType;
    index: number;
  }) => {
    const isBot = item.type === "bot";

    return isBot ? (
      <Bot key={index} response={item} handleClick={handleClickQuery} />
    ) : (
      <User key={index} response={item} />
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{
          flex: 1,
        }}
      >
        <View style={styles.header}>
          <Link href="/">
            <MaterialCommunityIcons name="arrow-left" size={18} />
          </Link>
          <Text>Zippy Support</Text>
        </View>

        <View
          style={{
            flex: 1,
          }}
        >
          {/* chat messages */}

          <View style={{ flex: 1 }}>
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderItem}
              keyExtractor={(item, index) => index.toString()}
              contentContainerStyle={{
                gap: 20,
                paddingHorizontal: 10,
                paddingVertical: 10,
              }}
              style={{
                paddingBottom: 50,
              }}
              ListFooterComponent={loading ? <TypingIndicator /> : null}
            />
            {/* {uploadImage && (
              <Image
                source={{ uri: uploadImage }}
                style={{
                  width: 100,
                  height: 100,
                }}
              />
            )} */}
          </View>

          {/* input */}
          {/* <View
            style={{
              height: 80,
              backgroundColor: "white",
              justifyContent: "center",
              paddingHorizontal: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
            }}
          >
            <TextInput
              placeholder="Type your query here."
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: "gray",
                borderRadius: 100,
              }}
            />
            <View
              style={{
                height: 40,
                width: 40,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "gray",
                borderRadius: 100,
              }}
            >
              <Ionicons name="send" size={20} />
            </View>
          </View> */}
          {showFeedback && (
            <FeedbackModal onRestartChat={() => setShowFeedBack(false)} />
          )}
        </View>

        {showInputModal.value && (
          <InputModal
            value={value}
            text={getInputText(showInputModal.type) || ""}
            setValue={setValue}
            onClose={() =>
              setShowInputModal({
                value: false,
                type: "",
              })
            }
            handleSubmit={handleSubmit}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Support;

const styles = StyleSheet.create({
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    gap: 10,
    paddingHorizontal: 10,
  },
});
