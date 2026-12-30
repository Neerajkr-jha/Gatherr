import { useState, useEffect, useContext, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../utils/axios";
import { useNavigate } from "react-router-dom";
import RazorpayCheckout from "@razorpay/razorpay-js/checkout";
import BookingOverview from "../components/BookingOverview";

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  const fetchBookings = useCallback((signal) => {
    return api.get("/bookings/my", { signal })
      .then(({ data }) => {
        if (signal?.aborted) return;
        if (!Array.isArray(data)) throw new Error("Invalid bookings response");
        setFailed(false);
        setBookings(data);
      })
      .catch((error) => {
        if (signal?.aborted) return;
        setFailed(true);
        console.error("Error fetching bookings:", error);
      })
      .finally(() => {
        if (!signal?.aborted) setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const controller = new AbortController();
    fetchBookings(controller.signal);
    return () => controller.abort();
  }, [user, navigate, fetchBookings]);

  const formatDate = (date) => {
    if (!date || Number.isNaN(new Date(date).getTime())) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const cancelBooking = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to cancel this booking request?"
      )
    ) {
      return;
    }

    setCancellingId(id);

    try {
      await api.delete(`/bookings/${id}/cancel`);
      await fetchBookings();
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Error cancelling booking"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const payForBooking = async (booking) => {
    if (payingId) return;

    setPayingId(booking._id);

    try {
      const { data } = await api.post("/payments/create-order", {
        bookingId: booking._id,
      });

      const checkout = await RazorpayCheckout({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: "Gatherr",
        description: "Event ticket payment",

        modal: { ondismiss: () => setPayingId(null) },
        handler: async (response) => {
          try {
            await api.post("/payments/verify", {
              bookingId: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            window.alert("Payment successful!");
            await fetchBookings();
          } catch (error) {
            window.alert(
              error.response?.data?.message ||
                "Payment verification failed. Please contact support if money was deducted."
            );
          } finally {
            setPayingId(null);
          }
        },
      });

      checkout.on("payment.failed", (response) => {
        window.alert(
          response.error?.description ||
            "Payment failed. Please try again."
        );
        setPayingId(null);
      });

      checkout.open();
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to start payment. Please try again."
      );
      setPayingId(null);
    }
  };

  if (!user) return null;

  return (
    <BookingOverview
      user={user}
      bookings={bookings}
      failed={failed}
      loading={loading}
      retry={() => {
        setLoading(true);
        fetchBookings();
      }}
      formatDate={formatDate}
      cancellingId={cancellingId}
      payingId={payingId}
      onCancel={cancelBooking}
      onPay={payForBooking}
    />
  );
};

export default UserDashboard;
