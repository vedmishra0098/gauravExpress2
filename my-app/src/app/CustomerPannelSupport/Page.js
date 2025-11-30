
"use client";

import { FaPhoneAlt, FaEnvelope } from "react-icons/fa";

const contacts = [
  {
    name: "Sudhanshu",
    role: "For all Sales related queries",
    phone: "+91-7903977987",
    email: "sudhanshu@parcelx.in",
  },
  {
    name: "Yogesh Tanwar Opr.",
    role: "For all Operation's related queries",
    phone: "+91-9818813446 / 9811399413",
    email: "sundaramsingh@parcelx.in / amit.jha@parcelx.in",
  },
  {
    name: "Amit Jha",
    role: "For all NDR related queries",
    phone: "+91-9811399413",
    email: "amit.jha@parcelx.in",
  },
  {
    name: "SHUBHAM",
    role: "For all Pickup related queries",
    phone: "+91-8595253231",
    email: "shubhamops@parcelx.in",
  },
  {
    name: "Finance",
    role: "For all Finance & Billing related queries",
    phone: "+91-9818817923",
    email: "finance@parcelx.in",
  },
  {
    name: "Suraj Narayan",
    role: "For weight dispute queries",
    phone: "+91-9811399383",
    email: "surajn@parcelx.in",
  },
  {
    name: "Priyanka",
    role: "For weight dispute queries",
    phone: "+91-9717830486",
    email: "priyankakumari@parcelx.in",
  },
  {
    name: "Support",
    role: "For all General queries",
    phone: "_",
    email: "support@parcelx.in",
  },
];

export default function SupportPage() {
  return (
    <>
      <main className="bg-white w-full min-h-screen flex flex-col items-center gap-14 py-7 rounded-xl">
        {/* <section className=" flex flex-col items-center mx-auto">
          <h1 className="text-4xl font-bold text-blue-600 mb-4">
            Welcome to Delivery Mediator – Gaurav Logistic Parcelx Support
          </h1>
          <p className="text-gray-700 text-center font-bold max-w-5xl mb-4">
            We are committed to providing fast, secure and hassle-free delivery
            services to our customers across India. This page will help you
            understand our processes, policies, and support options.
          </p>
        </section>

        <section className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-green-500 mb-2">
            Our Delivery Process
          </h2>
          <p className="text-gray-700 mb-2">
            At Parcelx, we ensure safe pickup, transit, and doorstep delivery
            for all parcels. Once your shipment is booked, our team coordinates
            pickups, updates tracking in real time, and delivers within
            committed timelines.
          </p>
          <p className="text-gray-700">
            We also offer express services for time-critical deliveries.
          </p>
        </section>

        <section className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-green-500 mb-2">
            Website & Data Security
          </h2>
          <p className="text-gray-700">
            Your data is safe with us. We follow strict security standards and
            encrypt all sensitive information. Our payment gateways are PCI-DSS
            compliant, ensuring your transactions remain secure at all times.
          </p>
        </section>

        <section className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-green-500 mb-2">
            NDR (Non-Delivery Report) & Order Cancellations
          </h2>
          <p className="text-gray-700 mb-2">
            Sometimes, deliveries may fail due to wrong addresses,
            unavailability, or refusal. In such cases, we generate an NDR and
            attempt re-delivery. If your order needs to be cancelled, please
            contact our NDR team immediately. Refunds or adjustments follow our
            standard policy.
          </p>
          <p className="text-gray-700">
            For any NDR issue, please reach out to Amit Jha (details below).
          </p>
        </section>

        <section className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-green-500 mb-2">
            Fast Delivery Promise
          </h2>
          <p className="text-gray-700">
            We specialize in same-day and next-day deliveries for metro cities.
            Our wide delivery network, real-time tracking and dedicated fleet
            ensure your parcels reach on time. Upgrade to express options for
            priority handling.
          </p>
        </section>

        <section className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-green-500 mb-2">
            Monthly One-Time Payment Option
          </h2>
          <p className="text-gray-700">
            For our regular business customers, we offer a convenient monthly
            billing cycle. You can pay once for all shipments in a month, saving
            time and admin effort. Please connect with our Finance team to
            enable this feature.
          </p>
        </section> */}

        <section className="max-w-5xl mx-auto">
          <h2 className="text-3xl text-center font-bold text-blue-600 mb-6">
            Contact Our Teams
          </h2>
          <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {contacts.map((contact, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl shadow hover:shadow-md transition p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-green-600">
                    {contact.name}
                  </h3>
                  <p className="text-gray-600 mt-1">{contact.role}</p>
                </div>
                <div className="mt-4 space-y-2 text-gray-700">
                  {contact.phone && (
                    <div className="flex items-center gap-2">
                      <FaPhoneAlt className="text-blue-500" />
                      <span>{contact.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <FaEnvelope className="text-blue-500" />
                    <span>{contact.email}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <div className="bg-white w-full flex justify-between items-center gap-6 rounded-xl p-20 my-7">
        <section className="">
          <h2 className="text-2xl font-bold text-green-500 mb-4">
            Frequently Asked Questions
          </h2>
          <ul className="list-disc list-inside text-gray-700 space-y-5">
            <li>
              How can I track my parcel? — Use the tracking link provided at
              dispatch.
            </li>
            <li>
              Can I change my delivery address? — Contact support before
              dispatch.
            </li>
            <li>
              How do I raise a claim for damage? — Reach out to our operations
              team.
            </li>
            <li>
              Is COD available? — Yes, for select pin codes. Check with sales.
            </li>
            <li>
              How to request bulk pickups? — Contact our pickup team below.
            </li>
          </ul>
        </section>
        <div>
          <img
            src={"./CustomerPannelImages/CustomerPannel/logoo.png"}
            alt="Image description"
          />
        </div>
      </div>
    </>
  );
}
