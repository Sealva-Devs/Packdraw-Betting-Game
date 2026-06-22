"use client";

import { Icon } from "@/components/ui/Icon";
import { useAuthStore } from "@/store/auth.store";
import Link from "next/link";

export default function WelcomeSection() {
  const { user } = useAuthStore();
  return (
    <div className="flex flex-col items-start gap-6 w-full">
      <h2 className="text-lg w-full h-[22px] text-[20px] leading-[22px] tracking-[-0.02em] font-medium text-text-muted">
        {user?.name ? `Welcome, ${user.name}!` : "Welcome"}
      </h2>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 w-full ">
        {/* Open a Pack Card */}
        <Link href="/packs" className="group cursor-pointer transform transition-all duration-500  hover:-rotate-1 w-full">
          <div className="text-white rounded-3xl border border-white/10 bg-linear-to-br from-[rgba(63,71,84,0.12)] via-[#090909] to-[rgba(63,71,84,0.12)] shadow-2xl duration-700 z-10 relative backdrop-blur-xl hover:border-white/25 overflow-hidden hover:shadow-white/5 hover:shadow-3xl w-full">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-tr from-white/5 to-white/10 opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
              <div style={{ animationDelay: '0.5s' }} className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-linear-to-tr from-white/10 to-transparent blur-3xl opacity-30 group-hover:opacity-50 transform group-hover:scale-110 transition-all duration-700 animate-bounce" />
              <div className="absolute top-10 left-10 w-16 h-16 rounded-full bg-white/5 blur-xl animate-ping" />
              <div style={{ animationDelay: '1s' }} className="absolute bottom-16 right-16 w-12 h-12 rounded-full bg-white/5 blur-lg animate-ping" />
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-full group-hover:translate-x-[-200%] transition-transform duration-1000" />
            </div>
            <div className="p-2 relative z-10 h-[180px] justify-end flex flex-col">
              <div className="flex flex-col items-center text-center">
                <div className="absolute bottom-0 right-0 h-full">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 rounded-full  group-hover:animate-ping" />
                    <div style={{ animationDelay: '0.5s' }} className="absolute inset-0 rounded-full   animate-pulse" />
                    <div className="p-6 rounded-full  transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 hover:shadow-white/20">
                      <Icon name="cards-xl" className="w-full h-full" size="xl" />
                    </div>
                  </div>
                </div>
                <div className="mb-4 transform group-hover:scale-105 transition-transform duration-300 w-full">
                  <p className="text-left ml-4 text-3xl font-bold bg-linear-to-r from-white via-gray-100 to-white bg-clip-text text-transparent animate-pulse">
                    Open a Pack
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Link>
        {/* Create a Battle Card */}
        <Link href="/create-battle" className="group cursor-pointer transform transition-all duration-500  hover:-rotate-1 w-full">
          <div className="text-white rounded-3xl border border-white/10 bg-linear-to-br from-[rgba(63,71,84,0.12)] via-[#090909] to-[rgba(63,71,84,0.12)] shadow-2xl duration-700 z-10 relative backdrop-blur-xl hover:border-white/25 overflow-hidden hover:shadow-white/5 hover:shadow-3xl w-full">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-tr from-white/5 to-white/10 opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
              <div style={{ animationDelay: '0.5s' }} className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-linear-to-tr from-white/10 to-transparent blur-3xl opacity-30 group-hover:opacity-50 transform group-hover:scale-110 transition-all duration-700 animate-bounce" />
              <div className="absolute top-10 left-10 w-16 h-16 rounded-full bg-white/5 blur-xl animate-ping" />
              <div style={{ animationDelay: '1s' }} className="absolute bottom-16 right-16 w-12 h-12 rounded-full bg-white/5 blur-lg animate-ping" />
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-full group-hover:translate-x-[-200%] transition-transform duration-1000" />
            </div>
            <div className="p-2 relative z-10 h-[180px] justify-end flex flex-col">
              <div className="flex flex-col items-center text-center">
                <div className="absolute bottom-0 right-0 h-full">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 rounded-full  group-hover:animate-ping" />
                    <div style={{ animationDelay: '0.5s' }} className="absolute inset-0 rounded-full   animate-pulse" />
                    <div className="p-6 rounded-full  transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 hover:shadow-white/20">
                      <Icon name="adventure-xl" className="w-full h-full" />
                    </div>
                  </div>
                </div>
                <div className="mb-4 transform group-hover:scale-105 transition-transform duration-300 w-full">
                  <p className="text-left ml-4 text-3xl font-bold bg-linear-to-r from-white via-gray-100 to-white bg-clip-text text-transparent animate-pulse">
                    Create a Battle
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Link>
        {/* Find a Deal Card */}
        <Link href="/upgrader" className="group cursor-pointer transform transition-all duration-500  hover:-rotate-1 w-full">
          <div className="text-white rounded-3xl border border-white/10 bg-linear-to-br from-[rgba(63,71,84,0.12)] via-[#090909] to-[rgba(63,71,84,0.12)] shadow-2xl duration-700 z-10 relative backdrop-blur-xl hover:border-white/25 overflow-hidden hover:shadow-white/5 hover:shadow-3xl w-full">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-tr from-white/5 to-white/10 opacity-40 group-hover:opacity-60 transition-opacity duration-500" />
              <div style={{ animationDelay: '0.5s' }} className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-linear-to-tr from-white/10 to-transparent blur-3xl opacity-30 group-hover:opacity-50 transform group-hover:scale-110 transition-all duration-700 animate-bounce" />
              <div className="absolute top-10 left-10 w-16 h-16 rounded-full bg-white/5 blur-xl animate-ping" />
              <div style={{ animationDelay: '1s' }} className="absolute bottom-16 right-16 w-12 h-12 rounded-full bg-white/5 blur-lg animate-ping" />
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/5 to-transparent transform -skew-x-12 translate-x-full group-hover:translate-x-[-200%] transition-transform duration-1000" />
            </div>
            <div className="p-2 relative z-10 h-[180px] justify-end flex flex-col">
              <div className="flex flex-col items-center text-center">
                <div className="absolute bottom-0 right-0 h-full">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 rounded-full  group-hover:animate-ping" />
                    <div style={{ animationDelay: '0.5s' }} className="absolute inset-0 rounded-full   animate-pulse" />
                    <div className="p-6 rounded-full  transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-500 hover:shadow-white/20">
                      <Icon name="rocket-xl" className="w-full h-full" />
                    </div>
                  </div>
                </div>
                <div className="mb-4 transform group-hover:scale-105 transition-transform duration-300 w-full">
                  <p className="text-left ml-4 text-3xl font-bold bg-linear-to-r from-white via-gray-100 to-white bg-clip-text text-transparent animate-pulse">
                    Find a Deal
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
