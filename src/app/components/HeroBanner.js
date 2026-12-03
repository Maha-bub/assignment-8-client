import Image from "next/image";
import { Button, Chip } from "@heroui/react";
import {
    ArrowRight,
    Heart,
    Snowflake,
    Users,
    Shirt,
    HandHeart,
} from "lucide-react";

const HeroBanner = () => {
    return (
        <section className="relative isolate overflow-hidden bg-[#101827] px-5 py-20 text-white sm:px-8 lg:px-16">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />

            <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-14 lg:flex-row lg:gap-16">

                {/* Left Content */}
                <div className="w-full flex-1 space-y-7">

                    <Chip
                        variant="bordered"
                        className="border-white/20 bg-white/10 px-3 py-5 text-cyan-200 backdrop-blur-xl"
                    >
                        <span className="flex items-center gap-2">
                            <Snowflake size={16} />
                            Together We Can Make a Difference
                        </span>
                    </Chip>

                    <div className="space-y-5">
                        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Spread Warmth,
                            <span className="block bg-linear-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
                                Share Happiness.
                            </span>
                        </h1>

                        <p className="max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                            A little kindness can make a big difference. Donate your
                            unused winter clothes and help people in need stay warm
                            this winter. Together, let&apos;s build a warmer and happier
                            community.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-4">
                        <Button
                            color="primary"
                            size="lg"
                            radius="full"
                            className="bg-linear-to-r from-cyan-500 to-blue-600 px-7 font-semibold shadow-lg shadow-blue-500/20"
                            endContent={<ArrowRight size={18} />}
                        >
                            Donate Clothes
                        </Button>

                        <Button
                            size="lg"
                            radius="full"
                            variant="bordered"
                            className="border-white/30 bg-white/5 px-7 font-semibold text-white backdrop-blur-xl hover:bg-white/10"
                        >
                            Explore Events
                        </Button>
                    </div>

                    {/* Statistics */}
                    <div className="grid max-w-lg grid-cols-3 gap-5 border-t border-white/10 pt-8">
                        <div>
                            <div className="flex items-center gap-2 text-cyan-300">
                                <Users size={19} />
                                <h3 className="text-2xl font-bold">1,250+</h3>
                            </div>
                            <p className="mt-1 text-sm text-slate-400">
                                People Helped
                            </p>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 text-cyan-300">
                                <Shirt size={19} />
                                <h3 className="text-2xl font-bold">850+</h3>
                            </div>
                            <p className="mt-1 text-sm text-slate-400">
                                Clothes Donated
                            </p>
                        </div>

                        <div>
                            <div className="flex items-center gap-2 text-cyan-300">
                                <HandHeart size={19} />
                                <h3 className="text-2xl font-bold">120+</h3>
                            </div>
                            <p className="mt-1 text-sm text-slate-400">
                                Volunteers
                            </p>
                        </div>
                    </div>
                </div>


                {/* Right Image Section */}
                <div className="relative w-full flex-1 lg:pr-5">

                    {/* Glass Background */}
                    <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-br from-cyan-400/20 to-blue-600/20 opacity-80 blur-2xl" />

                    <div className="relative rounded-[2rem] border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-2xl sm:p-4">

                        {/* Main Image */}
                        <div className="relative h-87.5 overflow-hidden rounded-[1.5rem] sm:h-112.5">
                            <Image
                                src="https://media.istockphoto.com/id/1388517849/photo/close-up-of-woman-packing-clothes-in-donation-boxes-for-charitable-foundation.jpg?s=612x612&w=0&k=20&c=fyM2ZninZ0QgDAfAeT3geXPYfhNnhenuV--lVJssqok="
                                alt="Woman packing clothes into donation boxes for charity"
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover"
                            />

                            {/* Image Overlay */}
                            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />

                            {/* Image Caption */}
                            <div className="absolute bottom-6 left-6 right-6">
                                <p className="text-sm font-medium text-cyan-200">
                                    Small Acts, Big Impact
                                </p>
                                <h3 className="mt-1 text-2xl font-bold text-white">
                                    Give Warmth. Give Hope.
                                </h3>
                            </div>
                        </div>

                    </div>

                    {/* Bottom Right Floating Card */}
                    <div className="absolute -bottom-7 right-0 z-20 -mr-3 sm:-mr-5 lg:-mr-8">
                        <div className="flex max-w-67.5 items-center gap-3 rounded-2xl border border-white/20 bg-slate-900/75 p-4 shadow-2xl backdrop-blur-2xl">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
                                <Heart size={25} fill="currentColor" />
                            </div>

                            <div>
                                <h4 className="font-semibold text-white">
                                    Every Donation Matters
                                </h4>
                                <p className="text-xs text-slate-300">
                                    Be someone&apos;s reason to smile.
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Top Right Badge */}
                    <div className="absolute -top-5 right-3 z-20 rounded-full border border-white/20 bg-slate-900/70 px-4 py-3 text-sm font-medium text-white shadow-lg backdrop-blur-xl sm:right-0">
                        <span className="flex items-center gap-2">
                            <Heart size={16} className="text-rose-400" />
                            Spread Kindness
                        </span>
                    </div>

                </div>

            </div>
        </section>
    );
};

export default HeroBanner;
