package com.baatein.views;

import android.content.Context;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;

import androidx.annotation.NonNull;

public class ShimmerView extends LinearLayout {
    private LinearLayout linearLayout;
    
    public ShimmerView(@NonNull Context context) {
        super(context);
        initView();
    }
    
    private void initView() {
        // Create a vertical LinearLayout as the main container
        setOrientation(LinearLayout.VERTICAL);
        
        // Create the shimmer item container
        linearLayout = new LinearLayout(getContext());
        linearLayout.setOrientation(LinearLayout.VERTICAL);
        
        // Add the container to this view
        LinearLayout.LayoutParams containerParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        addView(linearLayout, containerParams);
    }

    public void addView(View child, int index) {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            320
        );
        params.setMargins(0, 0, 0, 25);
        child.setLayoutParams(params);
        linearLayout.addView(child, index, params);
    }
}
