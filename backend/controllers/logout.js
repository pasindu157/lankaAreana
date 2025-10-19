export const logout = async(req,res)=>
{
     if (req.session.user) {
        req.session.destroy(err => {
            if (err) {
                console.error('Error destroying session:', err);
                return res.status(500).json({ success: false, message: 'Logout failed' });
            }
            // Optional: clear cookie on client
            res.clearCookie('connect.sid'); // default cookie name
            return res.status(200).json({ success: true, message: 'Logged out successfully' });
        });
    } else {
        return res.status(400).json({ success: false, message: 'No active session' });
    }
}