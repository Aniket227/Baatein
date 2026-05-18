package com.baatein.viewmanager;


import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;

import com.baatein.views.ShimmerView;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.ViewGroupManager;


public class ShimmerViewManager extends ViewGroupManager<ShimmerView> {
    @NonNull
    @Override
    public String getName() {
        return "BuystarsShimmer";
    }

    @NonNull
    @Override
    protected ShimmerView createViewInstance(@NonNull ThemedReactContext context) {
        ShimmerView shimmerView = new ShimmerView(context);
        return shimmerView;
    }
}
