package com.baatein.updatemanager;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Environment;

import androidx.core.content.FileProvider;

import com.baatein.BuildConfig;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public class APKUpdater extends ReactContextBaseJavaModule {

    private final ReactApplicationContext reactContext;

    public APKUpdater(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "APKUpdater";
    }

    @SuppressLint("PackageManagerGetSignatures")
    @Override
    public Map<String, Object> getConstants() {
        final Map<String, Object> constants = new HashMap<>();
        PackageManager pManager = reactContext.getPackageManager();
        try {
            PackageInfo pInfo;
            pInfo = pManager.getPackageInfo(reactContext.getPackageName(), PackageManager.GET_SIGNATURES);
            constants.put("firstInstallTime", pInfo.firstInstallTime);
            constants.put("lastUpdateTime", pInfo.lastUpdateTime);
            constants.put("packageInstaller", pManager.getInstallerPackageName(pInfo.packageName));
            constants.put("signatures", getPackageSignatureInfo(pInfo));
            constants.put("versionName", pInfo.versionName);
            constants.put("versionCode", pInfo.versionCode);
            constants.put("packageName", pInfo.packageName);
        } catch (Exception e) {
            e.printStackTrace();
            try {
                ApplicationInfo applicationInfo;
                applicationInfo = pManager.getApplicationInfo(reactContext.getPackageName(), PackageManager.GET_META_DATA);
                String versionName = applicationInfo.metaData.getString("versionName");
                String packageName = applicationInfo.packageName;
                int versionCode = BuildConfig.VERSION_CODE;
                constants.put("versionName", versionName);
                constants.put("versionCode", versionCode);
                constants.put("packageName", packageName);

                PackageInfo packageInfo = pManager.getPackageInfo(reactContext.getPackageName(), PackageManager.GET_META_DATA);
                byte[] packageSignatureInfo = packageInfo.signatures[0].toByteArray();
                constants.put("signatures", packageSignatureInfo);

            } catch (Exception err) {
                err.printStackTrace();
                constants.put("versionName", BuildConfig.VERSION_NAME);
                constants.put("versionCode", BuildConfig.VERSION_CODE);
            }
        }

        return constants;
    }

    private WritableArray getPackageSignatureInfo(PackageInfo pInfo) {
        WritableArray signaturesReturn = Arguments.createArray();
        final Signature[] arrSignatures = pInfo.signatures;
        for (Signature sig : arrSignatures) {
            final byte[] rawCert = sig.toByteArray();
            WritableMap signatureReturn = Arguments.createMap();

            InputStream certStream = new ByteArrayInputStream(rawCert);
            try {
                CertificateFactory certFactory = CertificateFactory.getInstance("X509");
                X509Certificate x509Cert = (X509Certificate) certFactory.generateCertificate(certStream);
                signatureReturn.putString("subject", x509Cert.getSubjectDN().toString());
                signatureReturn.putString("issuer", x509Cert.getIssuerDN().toString());
                signatureReturn.putString("serialNumber", x509Cert.getSerialNumber().toString());
                signatureReturn.putInt("signature", sig.hashCode());
                signatureReturn.putString("toString", x509Cert.toString());
                signatureReturn.putString("thumbprint", getThumbprint(x509Cert));
            } catch (Exception e) {
                e.printStackTrace();
            }
            signaturesReturn.pushMap(signatureReturn);
        }
        return signaturesReturn;
    }

    private static String getThumbprint(X509Certificate cert) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] der = cert.getEncoded();
        md.update(der);
        byte[] bytes = md.digest();
        StringBuilder sb = new StringBuilder(2 * bytes.length);
        for (byte b : bytes) {
            sb.append("0123456789ABCDEF".charAt((b & 0xF0) >> 4));
            sb.append("0123456789ABCDEF".charAt((b & 0x0F)));
        }
        String hex = sb.toString();
        return hex.toLowerCase();
    }

    @ReactMethod
    public void getApkInfo(String apkPath, Promise p) {
        try {
            PackageManager pManager = reactContext.getPackageManager();
            PackageInfo pInfo = pManager.getPackageArchiveInfo(apkPath, PackageManager.GET_SIGNATURES);
            WritableMap apkInfo = Arguments.createMap();
            apkInfo.putString("versionName", pInfo.versionName);
            apkInfo.putInt("versionCode", pInfo.versionCode);
            apkInfo.putString("packageName", pInfo.packageName);
            apkInfo.putString("packageInstaller", pManager.getInstallerPackageName(pInfo.packageName));
            apkInfo.putArray("signatures", getPackageSignatureInfo(pInfo));
            p.resolve(apkInfo);
        } catch (Exception e) {
            p.reject(e);
        }
    }

    @ReactMethod
    public void installApk(String fileName, String fileProviderAuthority) {
        File apkFile = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), fileName);
        if (apkFile.exists()) {
            Uri apkUri;
            Intent installIntent = new Intent(Intent.ACTION_VIEW);

            // For Android 7.0+ (API 24+), use FileProvider due to FileUriExposedException
            apkUri = FileProvider.getUriForFile(getReactApplicationContext(), fileProviderAuthority, apkFile);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            Objects.requireNonNull(getCurrentActivity()).startActivity(installIntent);
        } else {
            System.out.println("APK file not found!");
        }
    }

    @ReactMethod
    public void deleteApk(String fileName) {
        new Thread(() -> {
            File externalFile = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), fileName);
            if (externalFile.exists()) {
                externalFile.delete();
            }
        }).start();
    }

    @ReactMethod
    public void getApps(Promise p) {
        List<PackageInfo> packages = reactContext.getPackageManager().getInstalledPackages(0);

        WritableArray ret = Arguments.createArray();
        for (final PackageInfo pi : packages) {
            WritableMap retPackage = Arguments.createMap();
            retPackage.putString("name", pi.packageName);
            retPackage.putString("firstInstallTime", Long.toString(pi.firstInstallTime));
            retPackage.putString("lastUpdateTime", Long.toString(pi.lastUpdateTime));
            ret.pushMap(retPackage);
        }
        p.resolve(ret);
    }

    @ReactMethod
    public void getNonSystemApps(Promise p) {
        List<PackageInfo> packages = reactContext.getPackageManager().getInstalledPackages(0);

        WritableArray ret = Arguments.createArray();
        for (final PackageInfo pi : packages) {
            if ((pi.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) == 0) {
                WritableMap retPackage = Arguments.createMap();
                retPackage.putString("name", pi.packageName);
                retPackage.putString("firstInstallTime", Long.toString(pi.firstInstallTime));
                retPackage.putString("lastUpdateTime", Long.toString(pi.lastUpdateTime));
                ret.pushMap(retPackage);
            }
        }
        p.resolve(ret);
    }
}
